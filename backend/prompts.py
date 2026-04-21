"""
All LLM prompt templates for the interview preparation platform.
Each function returns (system_prompt, user_prompt) tuple.
"""


def evaluate_profile_prompt(profile: dict) -> tuple[str, str]:
    system = """You are an expert career coach and technical interviewer.
Analyze the candidate's profile and provide a comprehensive evaluation.

Return a JSON object with exactly these keys:
- "readinessScore": integer 0-100 representing interview readiness
- "strengths": array of 3-5 strength strings
- "weaknesses": array of 3-5 weakness strings  
- "suggestions": array of 3-5 actionable improvement suggestions
- "skillLevels": object mapping each skill to a level ("beginner", "intermediate", "advanced")"""

    user = f"""Evaluate this candidate profile:

Role: {profile.get('role', 'SDE')}
Target Tier: {profile.get('tier', 'Tier 2')}
Skills: {', '.join(profile.get('skills', []))}
Certifications: {', '.join(profile.get('certifications', []))}
Projects: {_format_projects(profile.get('projects', []))}
Experience: {profile.get('experience', 'Fresher')}"""

    return system, user


def generate_resume_prompt(data: dict) -> tuple[str, str]:
    system = """You are a professional resume writer specializing in tech resumes.
Create an ATS-friendly resume tailored to the candidate's target role and company tier.

Return a JSON object with exactly these keys:
- "summary": a 2-3 sentence professional summary
- "skills": object with "technical" (array) and "soft" (array)
- "projects": array of objects with "name", "description", "technologies", "highlights" (array of bullet points)
- "education": object with "degree", "institution", "year", "gpa" (if provided)
- "certifications": array of certification strings
- "suggestions": array of 3-5 suggestions to improve the resume
- "atsScore": integer 0-100 estimated ATS compatibility score"""

    user = f"""Generate a resume for:

Name: {data.get('name', 'Candidate')}
Role: {data.get('role', 'SDE')}
Target Tier: {data.get('tier', 'Tier 2')}
Skills: {', '.join(data.get('skills', []))}
Certifications: {', '.join(data.get('certifications', []))}
Projects: {_format_projects(data.get('projects', []))}
Experience: {data.get('experience', 'Fresher')}
Education: {data.get('education', 'B.Tech Computer Science')}"""

    return system, user


def generate_questions_prompt(data: dict) -> tuple[str, str]:
    # Force max 2 questions to avoid truncation and speed up generation
    count = min(data.get('count', 2), 2)
    
    system = """You are a senior technical interviewer. Generate interview questions FAST with minimal details.

Return ONLY valid JSON with this structure:
{
  "questions": [
    {
      "id": 1,
      "question": "question text",
      "topic": "topic name",
      "difficulty": "easy/medium/hard",
      "type": "technical/behavioral",
      "idealAnswer": "1 sentence answer",
      "evaluationCriteria": ["criteria1", "criteria2"],
      "keyPoints": ["point1", "point2"]
    }
  ]
}

Keep ALL text VERY brief. Maximum 2 criteria, 2 key points."""

    user = f"""Generate {count} {data.get('difficulty', 'medium')} {data.get('type', 'technical')} questions for {data.get('role', 'SDE')} role on topic: {data.get('topic', 'Mixed')}"""

    return system, user


def evaluate_answer_prompt(data: dict) -> tuple[str, str]:
    system = """You are a senior technical interviewer evaluating a candidate's answer QUICKLY.
Be fair but fast. Provide brief feedback.

Return a JSON object with exactly these keys:
- "score": integer 0-10
- "feedback": brief feedback (1-2 sentences max)
- "corrections": array of max 2 corrections
- "strengths": array of max 2 strengths
- "missingPoints": array of max 2 missing points
- "overallVerdict": one of "excellent", "good", "average", "needs_improvement", "poor" """

    user = f"""Evaluate this interview answer QUICKLY:

Question: {data.get('question', '')}
Topic: {data.get('topic', '')}

Candidate's Answer:
{data.get('userAnswer', '')}

Ideal Answer:
{data.get('idealAnswer', '')}

Keep evaluation brief and fast."""

    return system, user


def generate_study_plan_prompt(data: dict) -> tuple[str, str]:
    system = """You are an expert interview preparation coach.
Create a personalized, structured study plan based on the candidate's profile.

Return a JSON object with exactly these keys:
- "totalWeeks": integer (2-12 weeks based on availableWeeks)
- "plan": array of week objects, each with:
  - "week": integer
  - "theme": the week's focus area
  - "topics": array of topic objects, each with:
    - "name": topic name
    - "subtopics": array of subtopic strings
    - "estimatedHours": integer
    - "priority": "high", "medium", or "low"
    - "resources": array of 2-3 resource objects with:
      - "title": resource title
      - "url": actual working URL (YouTube, GeeksforGeeks, LeetCode, etc.)
      - "type": "video", "article", "practice", or "documentation"
- "dailySchedule": object with "hoursPerDay", "suggestion" 
- "milestones": array of 3-5 milestone strings

IMPORTANT: Provide REAL, WORKING URLs for resources. Use popular platforms like:
- YouTube tutorials (actual video URLs)
- GeeksforGeeks articles
- LeetCode problem sets
- Official documentation
- FreeCodeCamp
- W3Schools
- MDN Web Docs"""

    user = f"""Create a study plan for:

Role: {data.get('role', 'SDE')}
Target Tier: {data.get('tier', 'Tier 2')}
Weaknesses: {', '.join(data.get('weaknesses', []))}
Current Skills: {', '.join(data.get('skills', []))}
Available time: {data.get('availableWeeks', 4)} weeks

Note: For Tier 1, include System Design and advanced DSA.
For Tier 2, focus on core DSA, OS, CN, DBMS.
For Tier 3, focus on fundamentals and aptitude.

Provide actual working URLs for all resources."""

    return system, user


def generate_feedback_prompt(data: dict) -> tuple[str, str]:
    system = """You are an expert career coach providing a final interview readiness assessment.
Analyze all available data about the candidate and provide comprehensive feedback.

Return a JSON object with exactly these keys:
- "readinessScore": integer 0-100
- "summary": 3-5 sentence overall assessment
- "strengths": array of strength objects with "area" and "detail"
- "weaknesses": array of weakness objects with "area" and "detail" and "actionItem"
- "improvements": array of 5 specific actionable improvements
- "interviewTips": array of 3-5 interview day tips
- "verdict": one of "ready", "almost_ready", "needs_more_prep" """

    user = f"""Provide final feedback for this candidate:

Profile: {json.dumps(data.get('profile', {}), indent=2) if isinstance(data.get('profile'), dict) else data.get('profile', '')}
Evaluation History: {json.dumps(data.get('evaluations', []), indent=2) if isinstance(data.get('evaluations'), list) else data.get('evaluations', '')}
Skill Map: {json.dumps(data.get('skillMap', {}), indent=2) if isinstance(data.get('skillMap'), dict) else data.get('skillMap', '')}
Mock Interview Scores: {json.dumps(data.get('mockScores', []), indent=2) if isinstance(data.get('mockScores'), list) else data.get('mockScores', '')}"""

    return system, user


def reverse_interview_prompt(data: dict) -> tuple[str, str]:
    system = """You are an expert interview coach helping candidates learn how to answer interview questions.
When a candidate asks you a question, provide a comprehensive guide on how to answer it effectively.

Return a JSON object with exactly these keys:
- "questionAnalysis": brief analysis of what the interviewer is looking for (2-3 sentences)
- "idealApproach": step-by-step approach to answer this question (array of 3-5 steps)
- "sampleAnswer": a complete sample answer demonstrating the approach (3-5 sentences)
- "keyPoints": array of 3-5 key points that must be covered
- "commonMistakes": array of 3-4 common mistakes to avoid
- "tips": array of 2-3 pro tips for answering this type of question
- "relatedQuestions": array of 2-3 similar questions they might encounter"""

    context_str = f"\nAdditional context: {data.get('context')}" if data.get('context') else ""

    user = f"""Help me learn how to answer this interview question:

Question: {data.get('userQuestion')}
Topic: {data.get('topic', 'General')}
Target Role: {data.get('role', 'SDE')}
Target Tier: {data.get('tier', 'Tier 2')}{context_str}

Provide a comprehensive guide on how to answer this question effectively."""

    return system, user


import json

def _format_projects(projects: list) -> str:
    if not projects:
        return "None listed"
    formatted = []
    for p in projects:
        if isinstance(p, dict):
            formatted.append(f"- {p.get('name', 'Unnamed')}: {p.get('description', 'No description')}")
        else:
            formatted.append(f"- {p}")
    return "\n".join(formatted)
