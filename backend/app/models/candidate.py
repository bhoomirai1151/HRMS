"""
candidate.py - Candidate Models

Pydantic schemas for candidate operations.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class JobApplicationRequest(BaseModel):
    """Job application request."""
    candidate_id: str
    job_id: str
    resume_url: str
    cover_letter: str


class JobApplicationResponse(BaseModel):
    """Job application response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    job_id: str
    resume_url: str
    cover_letter: str
    status: str = "pending"
    applied_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None
    feedback: Optional[str] = None


class ApplicationStatusResponse(BaseModel):
    """Application status response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    job_id: str
    status: str
    applied_at: Optional[datetime] = None
    reviewed_at: Optional[datetime] = None
    feedback: Optional[str] = None
    score: Optional[float] = None


class CandidateProfileRequest(BaseModel):
    """Candidate profile update request."""
    full_name: Optional[str] = None
    phone: Optional[str] = None
    location: Optional[str] = None
    skills: Optional[List[str]] = None
    resume_url: Optional[str] = None
    experience_years: Optional[int] = None


class CandidateProfileResponse(BaseModel):
    """Candidate profile response."""
    id: str = Field(..., alias="_id")
    email: str
    full_name: str
    phone: Optional[str] = None
    location: Optional[str] = None
    skills: List[str] = []
    resume_url: Optional[str] = None
    experience_years: Optional[int] = None
    applied_at: Optional[datetime] = None
