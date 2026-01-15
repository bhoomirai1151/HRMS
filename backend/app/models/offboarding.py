"""
offboarding.py - Exit & Offboarding Models

Pydantic schemas for resignation, final settlement, and offboarding operations.
"""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class ResignationStatus(str, Enum):
    """Resignation status enum."""
    SUBMITTED = "submitted"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    WITHDRAWN = "withdrawn"
    COMPLETED = "completed"


class SettlementStatus(str, Enum):
    """Settlement status enum."""
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"


class ResignationRequest(BaseModel):
    """Employee resignation submission."""
    employee_id: str
    resignation_date: str  # Date of resignation
    last_working_day: str  # Final day in company
    reason: str
    notice_period_days: int = 30
    comments: Optional[str] = None


class ResignationResponse(BaseModel):
    """Resignation response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    resignation_date: datetime
    last_working_day: datetime
    reason: str
    notice_period_days: int
    comments: Optional[str]
    status: ResignationStatus = ResignationStatus.SUBMITTED
    submitted_at: datetime
    accepted_by: Optional[str] = None
    accepted_at: Optional[datetime] = None


class SettlementBreakdown(BaseModel):
    """Salary settlement breakdown."""
    basic_salary: float
    earned_leave_payout: float
    performance_bonus: float
    gratuity: float
    other_allowances: float
    deductions: float
    total_settlement: float


class FinalSettlement(BaseModel):
    """Final settlement request and details."""
    employee_id: str
    resignation_id: str
    settlement_breakdown: SettlementBreakdown
    tax_amount: float = 0.0
    net_amount: float
    settlement_date: str
    payment_method: str = Field(..., pattern="^(bank_transfer|cheque|cash)$")
    bank_account: Optional[str] = None
    notes: Optional[str] = None


class FinalSettlementResponse(BaseModel):
    """Final settlement response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    resignation_id: str
    settlement_breakdown: SettlementBreakdown
    tax_amount: float
    net_amount: float
    settlement_date: datetime
    payment_method: str
    bank_account: Optional[str]
    notes: Optional[str]
    status: SettlementStatus = SettlementStatus.PENDING
    approved_by: Optional[str] = None
    approved_at: Optional[datetime] = None
    paid_at: Optional[datetime] = None


class ExperienceLetter(BaseModel):
    """Experience letter details."""
    employee_id: str
    resignation_id: str
    designation: str
    department: str
    joining_date: str
    leaving_date: str
    strengths: List[str]
    performance_rating: str = Field(..., pattern="^(excellent|good|average|below_average)$")
    achievements: Optional[List[str]] = None
    rehire_eligible: bool = True
    additional_comments: Optional[str] = None


class ExperienceLetterResponse(BaseModel):
    """Experience letter response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    resignation_id: str
    designation: str
    department: str
    joining_date: datetime
    leaving_date: datetime
    strengths: List[str]
    performance_rating: str
    achievements: Optional[List[str]]
    rehire_eligible: bool
    additional_comments: Optional[str]
    generated_at: datetime
    issued_by: str
    issued_at: Optional[datetime] = None
    document_url: Optional[str] = None


class OffboardingChecklist(BaseModel):
    """Offboarding task checklist."""
    employee_id: str
    resignation_id: str
    tasks: List[dict] = Field(default_factory=list)
    completion_percentage: int = 0


class OffboardingChecklistResponse(BaseModel):
    """Offboarding checklist response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    resignation_id: str
    tasks: List[dict]
    completion_percentage: int
    created_at: datetime
    completed_at: Optional[datetime] = None


class OffboardingSummary(BaseModel):
    """Summary of the complete offboarding process."""
    employee_id: str
    resignation: Optional[ResignationResponse] = None
    final_settlement: Optional[FinalSettlementResponse] = None
    experience_letter: Optional[ExperienceLetterResponse] = None
    checklist: Optional[OffboardingChecklistResponse] = None
    overall_status: str  # pending, in_progress, completed
    last_updated: datetime
