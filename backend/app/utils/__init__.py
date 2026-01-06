"""
utils/__init__.py - Utility functions package initialization

Exports utility functions:
- response: Response formatting helpers
- permissions: Permission checking helpers
"""

from .response import success_response, error_response, SuccessResponse, ErrorResponse
from .permissions import (
    has_role,
    has_any_role,
    is_hr,
    is_employee,
    is_candidate,
    can_access_employee_data
)

__all__ = [
    # Response
    "success_response",
    "error_response",
    "SuccessResponse",
    "ErrorResponse",
    # Permissions
    "has_role",
    "has_any_role",
    "is_hr",
    "is_employee",
    "is_candidate",
    "can_access_employee_data"
]
