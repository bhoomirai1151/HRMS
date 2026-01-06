"""
user.py - User Authentication Models

Pydantic schemas for user registration, login, and token responses.
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional
from datetime import datetime


class UserRegisterRequest(BaseModel):
    """User registration request."""
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: str
    role: str = Field(..., pattern="^(hr|employee|candidate)$")


class UserLoginRequest(BaseModel):
    """User login request."""
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    """JWT token response."""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class UserResponse(BaseModel):
    """User public information response."""
    id: str = Field(..., alias="_id")
    email: str
    full_name: str
    role: str


class UserInDB(BaseModel):
    """User database model."""
    _id: str
    email: str
    full_name: str
    password_hash: str
    role: str
    created_at: datetime
    updated_at: datetime
