"""
dependencies.py - FastAPI Dependency Injection

Custom dependencies for authentication and authorization.
Provides role-based access control guards.
"""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer
from jose import JWTError
from app.core.security import decode_token
from app.config import settings

security = HTTPBearer()


async def get_current_user(credentials = Depends(security)) -> dict:
    """
    Get current authenticated user from JWT token.
    
    Args:
        credentials: HTTP Bearer credentials
        
    Returns:
        dict: Decoded user payload
        
    Raises:
        HTTPException: If token is invalid or expired
    """
    token = credentials.credentials
    
    try:
        payload = decode_token(token)
        user_email: str = payload.get("sub")
        if user_email is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token",
                headers={"WWW-Authenticate": "Bearer"}
            )
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"}
        )


async def get_current_hr(current_user: dict = Depends(get_current_user)) -> dict:
    """
    Get current HR user.
    Validates that user has 'hr' role.
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        dict: Authenticated HR user
        
    Raises:
        HTTPException: If user is not HR
    """
    if current_user.get("role") != "hr":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="HR access required"
        )
    return current_user


async def get_current_employee(current_user: dict = Depends(get_current_user)) -> dict:
    """
    Get current employee user.
    Validates that user has 'employee' role.
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        dict: Authenticated employee user
        
    Raises:
        HTTPException: If user is not employee
    """
    if current_user.get("role") != "employee":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Employee access required"
        )
    return current_user


async def get_current_candidate(current_user: dict = Depends(get_current_user)) -> dict:
    """
    Get current candidate user.
    Validates that user has 'candidate' role.
    
    Args:
        current_user: Current authenticated user
        
    Returns:
        dict: Authenticated candidate user
        
    Raises:
        HTTPException: If user is not candidate
    """
    if current_user.get("role") != "candidate":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Candidate access required"
        )
    return current_user
