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

# ==================== OFFER ACCEPTANCE ====================

class OfferAcceptanceRequest(BaseModel):
    """Offer acceptance request."""
    candidate_id: str
    job_id: str
    joining_date: str
    acceptance_notes: Optional[str] = None


class OfferAcceptanceResponse(BaseModel):
    """Offer acceptance response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    job_id: str
    status: str  # accepted, rejected, pending
    joining_date: str
    acceptance_notes: Optional[str] = None
    accepted_at: Optional[datetime] = None
    document_url: Optional[str] = None


# ==================== ONBOARDING ====================

class DocumentUploadRequest(BaseModel):
    """Document upload request."""
    candidate_id: str
    document_type: str  # aadhar, pan, passport, etc.
    document_url: str
    document_name: Optional[str] = None


class PolicyAcknowledgmentRequest(BaseModel):
    """Policy acknowledgment request."""
    candidate_id: str
    policy_type: str  # code_of_conduct, confidentiality, etc.
    acknowledged: bool
    acknowledged_at: Optional[datetime] = None


class BankDetailsRequest(BaseModel):
    """Bank details request."""
    candidate_id: str
    account_holder_name: str
    account_number: str
    ifsc_code: str
    bank_name: str
    branch_name: Optional[str] = None


class OnboardingDocumentResponse(BaseModel):
    """Onboarding document response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    document_type: str
    document_url: str
    document_name: Optional[str] = None
    uploaded_at: Optional[datetime] = None
    verified: bool = False
    verified_by: Optional[str] = None


class OnboardingPolicyResponse(BaseModel):
    """Onboarding policy response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    policy_type: str
    acknowledged: bool
    acknowledged_at: Optional[datetime] = None


class OnboardingBankDetailsResponse(BaseModel):
    """Bank details response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    account_holder_name: str
    account_number: str
    ifsc_code: str
    bank_name: str
    branch_name: Optional[str] = None
    verified: bool = False
    verified_by: Optional[str] = None


class OnboardingSummaryResponse(BaseModel):
    """Complete onboarding summary."""
    candidate_id: str
    documents: List[OnboardingDocumentResponse] = []
    policies: List[OnboardingPolicyResponse] = []
    bank_details: Optional[OnboardingBankDetailsResponse] = None
    offer_acceptance: Optional[OfferAcceptanceResponse] = None
    joining_instructions: Optional[str] = None
    onboarding_status: str  # not_started, in_progress, completed


# ==================== JOINING INSTRUCTIONS ====================

class JoiningInstructionsRequest(BaseModel):
    """Joining instructions request."""
    candidate_id: str
    instructions: str
    reporting_date: str
    reporting_time: Optional[str] = None
    reporting_location: str
    first_day_agenda: Optional[str] = None


class JoiningInstructionsResponse(BaseModel):
    """Joining instructions response."""
    id: str = Field(..., alias="_id")
    candidate_id: str
    instructions: str
    reporting_date: str
    reporting_time: Optional[str] = None
    reporting_location: str
    first_day_agenda: Optional[str] = None
    sent_at: Optional[datetime] = None
    acknowledged: bool = False
    acknowledged_at: Optional[datetime] = None