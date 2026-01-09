"""
auth.py - Authentication Routes

User registration, login, and token refresh endpoints.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, status
from app.database import get_database
from app.models.user import UserRegisterRequest, UserLoginRequest, TokenResponse
from app.services.auth_service import AuthService
from app.utils.response import success_response

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=dict)
async def register(
    user_data: UserRegisterRequest,
    db = Depends(get_database)
):
    """
    Register new user account.
    
    Args:
        user_data: User registration data (email, password, name, role)
        db: Database instance
        
    Returns:
        dict: Created user information
    """
    try:
        service = AuthService(db)
        user = await service.register(user_data)
        
        return success_response(
            message="Registration successful",
            data={
                "id": str(user["_id"]),
                "email": user["email"],
                "full_name": user["full_name"],
                "role": user["role"]
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Registration failed: {str(e)}"
        )


@router.post("/login", response_model=dict)
async def login(
    login_data: UserLoginRequest,
    db = Depends(get_database)
):
    """
    Login user and return JWT tokens.
    
    Args:
        login_data: User credentials (email, password)
        db: Database instance
        
    Returns:
        dict: Access token, refresh token, and token type
    """
    try:
        service = AuthService(db)
        tokens = await service.login(login_data)
        
        # Get user info to return with tokens
        users_collection = db["users"]
        user = await users_collection.find_one({"email": login_data.email})
        
        return success_response(
            message="Login successful",
            data={
                "access_token": tokens["access_token"],
                "refresh_token": tokens["refresh_token"],
                "user": {
                    "_id": str(user["_id"]),
                    "email": user["email"],
                    "full_name": user["full_name"],
                    "role": user["role"]
                }
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login error: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login failed: {str(e)}"
        )


@router.post("/refresh", response_model=dict)
async def refresh_token(
    refresh_token: str,
    db = Depends(get_database)
):
    """
    Refresh access token using refresh token.
    
    Args:
        refresh_token: Valid refresh token
        db: Database instance
        
    Returns:
        dict: New access token
    """
    try:
        service = AuthService(db)
        new_access_token = await service.refresh_access_token(refresh_token)
        
        return success_response(
            message="Token refreshed successfully",
            data={
                "access_token": new_access_token,
                "token_type": "bearer"
            }
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Token refresh failed"
        )


@router.post("/logout", response_model=dict)
async def logout():
    """
    Logout user.
    
    Note: JWT tokens don't require server-side logout.
    Client should delete stored tokens.
    
    Returns:
        dict: Logout confirmation
    """
    return success_response(message="Logout successful")
