"""
models/__init__.py - Models package initialization

Exports all Pydantic models for request/response validation
"""

from .user import (
    UserRegisterRequest,
    UserLoginRequest,
    TokenResponse,
    UserResponse,
    UserInDB
)
from .hr import (
    EmployeeCreateRequest,
    EmployeeResponse,
    JobPostingRequest,
    JobPostingResponse,
    CandidateStatusUpdate,
    CandidateApplicationResponse
)
from .employee import (
    AttendanceRequest,
    AttendanceResponse,
    LeaveRequestRequest,
    LeaveRequestResponse,
    EmployeeProfileResponse
)
from .candidate import (
    JobApplicationRequest,
    JobApplicationResponse,
    ApplicationStatusResponse,
    CandidateProfileRequest,
    CandidateProfileResponse
)
from .offboarding import (
    ResignationRequest,
    ResignationResponse,
    FinalSettlement,
    FinalSettlementResponse,
    ExperienceLetter,
    ExperienceLetterResponse,
    OffboardingChecklist,
    OffboardingChecklistResponse,
    OffboardingSummary
)

__all__ = [
    # User models
    "UserRegisterRequest",
    "UserLoginRequest",
    "TokenResponse",
    "UserResponse",
    "UserInDB",
    # HR models
    "EmployeeCreateRequest",
    "EmployeeResponse",
    "JobPostingRequest",
    "JobPostingResponse",
    "CandidateStatusUpdate",
    "CandidateApplicationResponse",
    # Employee models
    "AttendanceRequest",
    "AttendanceResponse",
    "LeaveRequestRequest",
    "LeaveRequestResponse",
    "EmployeeProfileResponse",
    # Candidate models
    "JobApplicationRequest",
    "JobApplicationResponse",
    "ApplicationStatusResponse",
    "CandidateProfileRequest",
    "CandidateProfileResponse",
    # Offboarding models
    "ResignationRequest",
    "ResignationResponse",
    "FinalSettlement",
    "FinalSettlementResponse",
    "ExperienceLetter",
    "ExperienceLetterResponse",
    "OffboardingChecklist",
    "OffboardingChecklistResponse",
    "OffboardingSummary"
]
