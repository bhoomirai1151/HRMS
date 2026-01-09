"""
auth_service.py - Authentication Service

Business logic for user authentication operations.
"""

from datetime import datetime, timedelta
from bson import ObjectId
from fastapi import HTTPException, status
from app.config import settings
from app.models.user import UserRegisterRequest, UserLoginRequest
from app.core.security import hash_password, verify_password, create_access_token, create_refresh_token


class AuthService:
    """Authentication service handling user registration and login."""
    
    def __init__(self, db):
        """
        Initialize auth service.
        
        Args:
            db: MongoDB database instance
        """
        self.db = db
        self.users_collection = db["users"]
    
    async def register(self, user_data: UserRegisterRequest) -> dict:
        """
        Register new user.
        
        Args:
            user_data: User registration data
            
        Returns:
            dict: Created user data
            
        Raises:
            HTTPException: If email already exists
        """
        # Check if email exists
        existing = await self.users_collection.find_one({"email": user_data.email})
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        
        # Create user
        user = {
            "email": user_data.email,
            "full_name": user_data.full_name,
            "password_hash": hash_password(user_data.password),
            "role": user_data.role,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        result = await self.users_collection.insert_one(user)
        user["_id"] = str(result.inserted_id)
        return user
    
    async def login(self, login_data: UserLoginRequest) -> dict:
        """
        Authenticate user and generate tokens.
        
        Args:
            login_data: User login credentials
            
        Returns:
            dict: Access and refresh tokens
            
        Raises:
            HTTPException: If credentials are invalid
        """
        # Find user
        user = await self.users_collection.find_one({"email": login_data.email})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Debug logging
        import logging
        logger = logging.getLogger(__name__)
        logger.info(f"Login attempt for: {login_data.email}")
        logger.info(f"Password hash type: {type(user.get('password_hash'))}")
        logger.info(f"Password hash value (first 30 chars): {str(user.get('password_hash'))[:30]}")
        
        # Check if password_hash exists and is valid
        if not user.get("password_hash"):
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="User account is corrupted. Please contact administrator."
            )
        
        # Verify password
        if not verify_password(login_data.password, user["password_hash"]):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )
        
        # Generate tokens
        user_id = str(user["_id"])
        access_token = create_access_token(
            data={"sub": user["email"], "_id": user_id, "role": user["role"]}
        )
        refresh_token = create_refresh_token(
            data={"sub": user["email"], "_id": user_id, "role": user["role"]}
        )
        
        return {
            "access_token": access_token,
            "refresh_token": refresh_token
        }
    
    async def refresh_access_token(self, refresh_token: str) -> str:
        """
        Generate new access token from refresh token.
        
        Args:
            refresh_token: Valid refresh token
            
        Returns:
            str: New access token
            
        Raises:
            HTTPException: If refresh token is invalid
        """
        from app.core.security import decode_token
        
        try:
            payload = decode_token(refresh_token, secret_key=settings.jwt_refresh_secret)
            user_email = payload.get("sub")
            user_id = payload.get("_id")
            role = payload.get("role")
            
            if not user_email:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid refresh token"
                )
            
            # Generate new access token
            access_token = create_access_token(
                data={"sub": user_email, "_id": user_id, "role": role}
            )
            return access_token
        except:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid or expired refresh token"
            )
