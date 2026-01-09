"""
security.py - Security Utilities

JWT token generation/validation and password hashing utilities.
Uses base64 for password encoding and python-jose for JWT operations.
"""

import base64
from jose import JWTError, jwt
from datetime import datetime, timedelta
from app.config import settings


def hash_password(password: str) -> str:
    """
    Encode password using base64.
    
    Args:
        password: Plain text password
        
    Returns:
        str: Base64 encoded password
    """
    return base64.b64encode(password.encode()).decode()


def verify_password(plain_password: str, encoded_password: str) -> bool:
    """
    Verify plain password against encoded password.
    
    Args:
        plain_password: Plain text password to verify
        encoded_password: Base64 encoded password from database
        
    Returns:
        bool: True if passwords match
    """
    try:
        decoded = base64.b64decode(encoded_password.encode()).decode()
        return plain_password == decoded
    except Exception:
        return False


def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    """
    Create JWT access token.
    
    Args:
        data: Claims to encode in token
        expires_delta: Custom expiration time
        
    Returns:
        str: Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(
            minutes=settings.access_token_expire_minutes
        )
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(
        to_encode,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm
    )
    return encoded_jwt


def create_refresh_token(data: dict) -> str:
    """
    Create JWT refresh token.
    
    Args:
        data: Claims to encode in token
        
    Returns:
        str: Encoded JWT refresh token
    """
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(
        days=settings.refresh_token_expire_days
    )
    to_encode.update({"exp": expire, "type": "refresh"})
    encoded_jwt = jwt.encode(
        to_encode,
        settings.jwt_refresh_secret,
        algorithm=settings.jwt_algorithm
    )
    return encoded_jwt


def decode_token(token: str, secret_key: str = None) -> dict:
    """
    Decode and validate JWT token.
    
    Args:
        token: JWT token to decode
        secret_key: Secret key for decoding (uses access secret by default)
        
    Returns:
        dict: Decoded token payload
        
    Raises:
        JWTError: If token is invalid or expired
    """
    if secret_key is None:
        secret_key = settings.jwt_secret_key
    
    try:
        payload = jwt.decode(
            token,
            secret_key,
            algorithms=[settings.jwt_algorithm]
        )
        return payload
    except JWTError:
        raise
