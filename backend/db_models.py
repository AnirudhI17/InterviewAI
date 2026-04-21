"""
SQLAlchemy ORM models for PostgreSQL tables.
Stores users, profiles, AI evaluations, and mock interview sessions.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Text,
    ForeignKey, JSON,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from database import Base


def utcnow():
    return datetime.now(timezone.utc)


# ─── Users ────────────────────────────────────────────────────────────
class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String(255), unique=True, nullable=False, index=True)
    name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    has_completed_profile = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    # Relationships
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    evaluation = relationship("Evaluation", back_populates="user", uselist=False, cascade="all, delete-orphan")
    mock_sessions = relationship("MockSession", back_populates="user", cascade="all, delete-orphan")
    app_state = relationship("AppState", back_populates="user", uselist=False, cascade="all, delete-orphan")


# ─── User Profile ────────────────────────────────────────────────────
class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    role = Column(String(100), default="SDE")
    tier = Column(String(50), default="Tier 2")
    experience = Column(String(100), default="Fresher")
    education = Column(String(255), default="B.Tech Computer Science")
    skills = Column(JSON, default=list)          # ["Python", "React", ...]
    projects = Column(JSON, default=list)         # [{"name": "...", "description": "..."}]
    certifications = Column(JSON, default=list)   # ["AWS Certified...", ...]
    skill_map = Column(JSON, default=dict)        # {"Python": 70, "React": 55}
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="profile")


# ─── AI Evaluation ───────────────────────────────────────────────────
class Evaluation(Base):
    __tablename__ = "evaluations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    readiness_score = Column(Float, default=0.0)
    strengths = Column(JSON, default=list)        # ["Good at DS", ...]
    weaknesses = Column(JSON, default=list)
    suggestions = Column(JSON, default=list)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="evaluation")


# ─── Mock Interview Sessions ─────────────────────────────────────────
class MockSession(Base):
    __tablename__ = "mock_sessions"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    questions = Column(JSON, default=list)
    answers = Column(JSON, default=list)
    evaluations = Column(JSON, default=list)
    current_index = Column(Integer, default=0)
    is_active = Column(Boolean, default=False)
    is_complete = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utcnow)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="mock_sessions")


# ─── Flexible App State (resume, study plan, mode, etc.) ─────────────
class AppState(Base):
    __tablename__ = "app_state"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    mode = Column(String(50), default="guided")
    resume = Column(JSON, nullable=True)          # Generated resume JSON
    study_plan = Column(JSON, nullable=True)       # Generated study plan JSON
    questions = Column(JSON, default=list)          # Saved practice questions
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    user = relationship("User", back_populates="app_state")
