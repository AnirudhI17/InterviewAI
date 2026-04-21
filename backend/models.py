"""
Pydantic request models for API endpoints.
Response models are flexible (raw JSON from LLM).
"""

from pydantic import BaseModel, Field
from typing import Optional


class ProfileRequest(BaseModel):
    name: str = "Candidate"
    role: str = "SDE"
    tier: str = "Tier 2"
    skills: list[str] = []
    projects: list[dict | str] = []
    certifications: list[str] = []
    experience: str = "Fresher"


class ResumeRequest(BaseModel):
    name: str = "Candidate"
    role: str = "SDE"
    tier: str = "Tier 2"
    skills: list[str] = []
    projects: list[dict | str] = []
    certifications: list[str] = []
    experience: str = "Fresher"
    education: str = "B.Tech Computer Science"


class QuestionRequest(BaseModel):
    topic: str = "Mixed"
    difficulty: str = "medium"
    type: str = "mixed"
    count: int = 5
    role: str = "SDE"
    tier: str = "Tier 2"
    experience: str = "Fresher"
    domain: str = "Not Specified"
    weaknesses: list[str] = []


class AnswerEvalRequest(BaseModel):
    question: str
    userAnswer: str
    idealAnswer: str = ""
    topic: str = ""
    difficulty: str = "medium"
    criteria: list[str] = []


class StudyPlanRequest(BaseModel):
    role: str = "SDE"
    tier: str = "Tier 2"
    weaknesses: list[str] = []
    skills: list[str] = []
    availableWeeks: int = 4


class FeedbackRequest(BaseModel):
    profile: dict = {}
    evaluations: list[dict] = []
    skillMap: dict = {}
    mockScores: list[dict] = []


class ReverseInterviewRequest(BaseModel):
    userQuestion: str
    topic: str = "General"
    role: str = "SDE"
    tier: str = "Tier 2"
    context: str = ""
