"""
InterviewAI Backend — FastAPI + Gemini LLM + PostgreSQL
Full API with auth, state persistence, and AI proxy endpoints.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

load_dotenv()

from database import engine, Base, get_db
from db_models import User, UserProfile, Evaluation, MockSession, AppState
from auth import hash_password, verify_password, create_access_token, decode_access_token
from models import (
    ProfileRequest,
    ResumeRequest,
    QuestionRequest,
    AnswerEvalRequest,
    StudyPlanRequest,
    FeedbackRequest,
    ReverseInterviewRequest,
)
from prompts import (
    evaluate_profile_prompt,
    generate_resume_prompt,
    generate_questions_prompt,
    evaluate_answer_prompt,
    generate_study_plan_prompt,
    generate_feedback_prompt,
    reverse_interview_prompt,
)
from llm import call_llm
from pydantic import BaseModel
from typing import Optional


# ─── Pydantic models for auth/state endpoints ────────────────────────
class SignupRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


class StateSyncRequest(BaseModel):
    profile: Optional[dict] = None
    evaluation: Optional[dict] = None
    skillMap: Optional[dict] = None
    mode: Optional[str] = None
    resume: Optional[dict] = None
    studyPlan: Optional[dict] = None
    questions: Optional[list] = None
    mockSession: Optional[dict] = None
    hasCompletedProfile: Optional[bool] = None


# ─── Lifespan: create tables on startup ──────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield


app = FastAPI(
    title="InterviewAI API",
    description="AI-powered interview preparation platform backend",
    version="2.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server (must be before routes)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://127.0.0.1:5173", 
        "http://localhost:5174", 
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)


# ─── Auth dependency ─────────────────────────────────────────────────
async def get_current_user(
    authorization: str = Header(None),
    db: AsyncSession = Depends(get_db),
) -> User:
    """Extract and validate JWT from Authorization header."""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")

    token = authorization.split(" ", 1)[1]
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    result = await db.execute(select(User).where(User.email == payload["sub"]))
    user = result.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


# ═══════════════════════════════════════════════════════════════════════
#  HEALTH
# ═══════════════════════════════════════════════════════════════════════
@app.get("/health")
async def health():
    return {"status": "ok"}


# ═══════════════════════════════════════════════════════════════════════
#  AUTH ENDPOINTS
# ═══════════════════════════════════════════════════════════════════════
@app.post("/auth/signup")
async def signup(req: SignupRequest, db: AsyncSession = Depends(get_db)):
    # Check if email already exists
    result = await db.execute(select(User).where(User.email == req.email.lower()))
    if result.scalar_one_or_none():
        raise HTTPException(status_code=409, detail="An account with this email already exists")

    # Create user
    user = User(
        email=req.email.lower(),
        name=req.name.strip(),
        hashed_password=hash_password(req.password),
    )
    db.add(user)
    await db.flush()  # Generate user.id before using it in foreign keys

    # Create empty related rows
    db.add(UserProfile(user_id=user.id))
    db.add(Evaluation(user_id=user.id))
    db.add(AppState(user_id=user.id))

    await db.commit()
    await db.refresh(user)

    token = create_access_token({"sub": user.email})

    return {
        "token": token,
        "user": {
            "id": str(user.id),
            "email": user.email,
            "name": user.name,
            "hasCompletedProfile": user.has_completed_profile,
        },
    }


@app.post("/auth/login")
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == req.email.lower()))
    user = result.scalar_one_or_none()

    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    token = create_access_token({"sub": user.email})

    return {
        "token": token,
        "user": {
            "id": str(user.id),
            "email": user.email,
            "name": user.name,
            "hasCompletedProfile": user.has_completed_profile,
        },
    }


@app.get("/auth/me")
async def get_me(user: User = Depends(get_current_user)):
    return {
        "id": str(user.id),
        "email": user.email,
        "name": user.name,
        "hasCompletedProfile": user.has_completed_profile,
    }


# ═══════════════════════════════════════════════════════════════════════
#  STATE ENDPOINTS — load & sync full app state
# ═══════════════════════════════════════════════════════════════════════
@app.get("/state/load")
async def load_state(
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Load the full persisted state for the frontend Zustand store."""
    # Profile
    result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
    profile = result.scalar_one_or_none()

    # Evaluation
    result = await db.execute(select(Evaluation).where(Evaluation.user_id == user.id))
    evaluation = result.scalar_one_or_none()

    # App state (resume, study plan, mode, questions)
    result = await db.execute(select(AppState).where(AppState.user_id == user.id))
    app_state = result.scalar_one_or_none()

    # Latest mock session
    result = await db.execute(
        select(MockSession)
        .where(MockSession.user_id == user.id)
        .order_by(MockSession.updated_at.desc())
        .limit(1)
    )
    mock = result.scalar_one_or_none()

    return {
        "profile": {
            "name": user.name,
            "role": profile.role if profile else "SDE",
            "tier": profile.tier if profile else "Tier 2",
            "experience": profile.experience if profile else "Fresher",
            "education": profile.education if profile else "B.Tech Computer Science",
            "skills": profile.skills if profile else [],
            "certifications": profile.certifications if profile else [],
            "projects": profile.projects if profile else [],
        },
        "evaluation": {
            "readinessScore": evaluation.readiness_score if evaluation else 0,
            "strengths": evaluation.strengths if evaluation else [],
            "weaknesses": evaluation.weaknesses if evaluation else [],
            "suggestions": evaluation.suggestions if evaluation else [],
        },
        "skillMap": profile.skill_map if profile else {},
        "mode": app_state.mode if app_state else "guided",
        "resume": app_state.resume if app_state else None,
        "studyPlan": app_state.study_plan if app_state else None,
        "questions": app_state.questions if app_state else [],
        "mockSession": {
            "questions": mock.questions if mock else [],
            "currentIndex": mock.current_index if mock else 0,
            "answers": mock.answers if mock else [],
            "evaluations": mock.evaluations if mock else [],
            "isActive": mock.is_active if mock else False,
            "isComplete": mock.is_complete if mock else False,
        },
        "hasCompletedProfile": user.has_completed_profile,
    }


@app.post("/state/sync")
async def sync_state(
    req: StateSyncRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Persist the frontend Zustand state to the database."""

    # ── Profile ──
    if req.profile is not None:
        result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
        profile = result.scalar_one_or_none()
        if not profile:
            profile = UserProfile(user_id=user.id)
            db.add(profile)

        profile.role = req.profile.get("role", profile.role)
        profile.tier = req.profile.get("tier", profile.tier)
        profile.experience = req.profile.get("experience", profile.experience)
        profile.education = req.profile.get("education", profile.education)
        profile.skills = req.profile.get("skills", profile.skills)
        profile.certifications = req.profile.get("certifications", profile.certifications)
        profile.projects = req.profile.get("projects", profile.projects)

        # Update user name if provided in profile
        if req.profile.get("name"):
            user.name = req.profile["name"]

    # ── Skill map ──
    if req.skillMap is not None:
        result = await db.execute(select(UserProfile).where(UserProfile.user_id == user.id))
        profile = result.scalar_one_or_none()
        if profile:
            profile.skill_map = req.skillMap

    # ── Evaluation ──
    if req.evaluation is not None:
        result = await db.execute(select(Evaluation).where(Evaluation.user_id == user.id))
        evaluation = result.scalar_one_or_none()
        if not evaluation:
            evaluation = Evaluation(user_id=user.id)
            db.add(evaluation)

        evaluation.readiness_score = req.evaluation.get("readinessScore", 0)
        evaluation.strengths = req.evaluation.get("strengths", [])
        evaluation.weaknesses = req.evaluation.get("weaknesses", [])
        evaluation.suggestions = req.evaluation.get("suggestions", [])

    # ── App state (mode, resume, study plan, questions) ──
    result = await db.execute(select(AppState).where(AppState.user_id == user.id))
    app_state = result.scalar_one_or_none()
    if not app_state:
        app_state = AppState(user_id=user.id)
        db.add(app_state)

    if req.mode is not None:
        app_state.mode = req.mode
    if req.resume is not None:
        app_state.resume = req.resume
    if req.studyPlan is not None:
        app_state.study_plan = req.studyPlan
    if req.questions is not None:
        app_state.questions = req.questions

    # ── Mock session ──
    if req.mockSession is not None:
        ms = req.mockSession
        # Find active session or create new one
        result = await db.execute(
            select(MockSession)
            .where(MockSession.user_id == user.id, MockSession.is_complete == False)
            .order_by(MockSession.updated_at.desc())
            .limit(1)
        )
        mock = result.scalar_one_or_none()

        if ms.get("isActive") or (ms.get("questions") and len(ms["questions"]) > 0):
            if not mock:
                mock = MockSession(user_id=user.id)
                db.add(mock)
            mock.questions = ms.get("questions", [])
            mock.current_index = ms.get("currentIndex", 0)
            mock.answers = ms.get("answers", [])
            mock.evaluations = ms.get("evaluations", [])
            mock.is_active = ms.get("isActive", False)
            mock.is_complete = ms.get("isComplete", False)

    # ── Profile completion flag ──
    if req.hasCompletedProfile is not None:
        user.has_completed_profile = req.hasCompletedProfile

    await db.commit()
    return {"status": "synced"}


# ═══════════════════════════════════════════════════════════════════════
#  AI / LLM PROXY ENDPOINTS (unchanged logic)
# ═══════════════════════════════════════════════════════════════════════
@app.post("/evaluate-profile")
async def evaluate_profile(req: ProfileRequest):
    try:
        system, user = evaluate_profile_prompt(req.model_dump())
        result = await call_llm(system, user)
        return result
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")


@app.post("/generate-resume")
async def generate_resume(req: ResumeRequest):
    try:
        system, user = generate_resume_prompt(req.model_dump())
        result = await call_llm(system, user)
        return result
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")


@app.post("/generate-questions")
async def generate_questions(req: QuestionRequest):
    try:
        # Force max 2 questions for faster generation
        req.count = min(req.count, 2)
        
        system, user = generate_questions_prompt(req.model_dump())
        # Use mock API key for question generation
        result = await call_llm(system, user, use_mock_key=True)
        
        # Ensure we have questions array
        if not isinstance(result, dict) or 'questions' not in result:
            raise Exception("Invalid response format from LLM")
        
        return result
    except Exception as e:
        import traceback
        error_msg = str(e)
        traceback.print_exc()  # Print full traceback to logs
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        
        # Return a fallback response instead of failing
        print(f"Question generation failed, returning fallback: {error_msg}")
        return {
            "questions": [
                {
                    "id": 1,
                    "question": "Explain the difference between a process and a thread.",
                    "topic": "OS",
                    "difficulty": "medium",
                    "type": "technical",
                    "idealAnswer": "A process is an independent program with its own memory space, while a thread is a lightweight unit of execution within a process that shares memory with other threads.",
                    "evaluationCriteria": ["Understanding of process isolation", "Knowledge of thread characteristics"],
                    "keyPoints": ["Process independence", "Thread lightweight nature"]
                },
                {
                    "id": 2,
                    "question": "What is polymorphism in OOP?",
                    "topic": "OOP",
                    "difficulty": "medium",
                    "type": "technical",
                    "idealAnswer": "Polymorphism allows objects of different classes to be treated as objects of a common parent class, enabling methods to behave differently based on the object type.",
                    "evaluationCriteria": ["Understanding of polymorphism concept", "Knowledge of method overriding"],
                    "keyPoints": ["Common interface", "Different implementations"]
                }
            ]
        }


@app.post("/evaluate-answer")
async def evaluate_answer(req: AnswerEvalRequest):
    try:
        system, user = evaluate_answer_prompt(req.model_dump())
        # Use mock API key for answer evaluation during mock interviews
        result = await call_llm(system, user, use_mock_key=True)
        return result
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")


@app.post("/generate-study-plan")
async def generate_study_plan(req: StudyPlanRequest):
    try:
        system, user = generate_study_plan_prompt(req.model_dump())
        result = await call_llm(system, user)
        return result
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")


@app.post("/feedback")
async def feedback(req: FeedbackRequest):
    try:
        system, user = generate_feedback_prompt(req.model_dump())
        result = await call_llm(system, user)
        return result
    except Exception as e:
        error_msg = str(e)
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")


@app.post("/reverse-interview")
async def reverse_interview(req: ReverseInterviewRequest):
    """
    Reverse interview mode: User asks how to answer a question, AI provides guidance.
    """
    try:
        system, user = reverse_interview_prompt(req.model_dump())
        result = await call_llm(system, user)
        return result
    except Exception as e:
        import traceback
        error_msg = str(e)
        traceback.print_exc()
        if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg or "quota" in error_msg.lower():
            raise HTTPException(status_code=429, detail="API rate limit exceeded. Please try again in a few moments.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")
