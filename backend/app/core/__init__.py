"""
core/__init__.py - Core utilities package initialization

Exports core functionality:
- security: JWT and password utilities
- dependencies: FastAPI dependency injection
"""

from .security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token
)
from .dependencies import (
    get_current_user,
    get_current_hr,
    get_current_employee,
    get_current_candidate
)

__all__ = [
    # Security
    "hash_password",
    "verify_password",
    "create_access_token",
    "create_refresh_token",
    "decode_token",
    # Dependencies
    "get_current_user",
    "get_current_hr",
    "get_current_employee",
    "get_current_candidate"
]
