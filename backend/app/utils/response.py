"""
response.py - Response Formatting Utilities

Standard response format for all API endpoints.
"""

from pydantic import BaseModel
from typing import Any, Optional


class SuccessResponse(BaseModel):
    """Standard success response format."""
    success: bool = True
    message: str
    data: Any = None


class ErrorResponse(BaseModel):
    """Standard error response format."""
    success: bool = False
    message: str
    error: Optional[str] = None


def success_response(message: str, data: Any = None) -> dict:
    """
    Create standard success response.
    
    Args:
        message: Success message
        data: Response data
        
    Returns:
        dict: Standard success response
    """
    return {
        "success": True,
        "message": message,
        "data": data
    }


def error_response(message: str, error: str = None) -> dict:
    """
    Create standard error response.
    
    Args:
        message: Error message
        error: Error type
        
    Returns:
        dict: Standard error response
    """
    return {
        "success": False,
        "message": message,
        "error": error
    }
