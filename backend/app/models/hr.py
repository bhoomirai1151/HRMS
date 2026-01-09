"""
hr.py - HR Management Models

Pydantic schemas for HR operations.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


class EmployeeCreateRequest(BaseModel):
    """Employee creation request."""
    email: str
    full_name: str
    department: str
    position: str
    phone: Optional[str] = None
    hire_date: Optional[str] = None


class EmployeeResponse(BaseModel):
    """Employee response."""
    id: str = Field(..., alias="_id")
    email: str
    full_name: str
    department: str
    position: str
    phone: Optional[str] = None
    hire_date: Optional[str] = None


class JobPostingRequest(BaseModel):
    """Job posting creation request."""
    id: str
    title: str
    department: str
    location: str
    type: str
    description: str
    requirements: str
    responsibilities: str
    salary_range: Optional[str] = None


class JobPostingResponse(BaseModel):
    """Job posting response."""
    mongo_id: str = Field(..., alias="_id")
    id: str
    title: str
    department: str
    location: str
    type: str
    description: str
    requirements: str
    responsibilities: str
    salary_range: Optional[str] = None
    posted_date: datetime
    status: str = "active"


class CandidateStatusUpdate(BaseModel):
    """Update candidate application status."""
    status: str = Field(..., pattern="^(pending|reviewing|shortlisted|interview|offered|rejected|withdrawn)$")
    feedback: Optional[str] = None


class CandidateApplicationResponse(BaseModel):
    """Candidate application response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    job_id: str
    status: str
    applied_at: datetime
    feedback: Optional[str] = None
