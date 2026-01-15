"""
config.py - Configuration Management

Centralized configuration using Pydantic Settings.
Loads environment variables from .env file.
"""

from pydantic_settings import BaseSettings
from typing import List
import os
from pathlib import Path


class Settings(BaseSettings):
    """Application settings from environment variables."""
    
    # Database
    mongodb_url: str
    
    # JWT
    jwt_secret_key: str
    jwt_refresh_secret: str
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 15
    refresh_token_expire_days: int = 7
    
    # Gemini AI
    gemini_api_key: str = ""
    
    # Email Configuration
    SMTP_SERVER: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    FROM_EMAIL: str = "noreply@hrms.com"
    COMPANY_NAME: str = "HRMS Company"
    
    # CORS
    cors_origins: List[str] = [
        "http://localhost:5173", 
        "http://localhost:5177",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5177"
    ]
    
    # App
    app_name: str = "HRMS Backend API"
    app_version: str = "1.0.0"
    debug: bool = False
    
    class Config:
        env_file = ".env"
        case_sensitive = False


# Try to load from .env in current directory or parent directory
for env_path in [Path(".env"), Path("../.env"), Path("../../.env")]:
    if env_path.exists():
        settings = Settings(_env_file=env_path)
        break
else:
    # If no .env found, try loading from environment variables
    settings = Settings()
