"""
notification.py - Notification Models

Pydantic schemas for notification system.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class NotificationCreate(BaseModel):
    """Create notification request."""
    user_id: str
    type: str = Field(..., pattern="^(leave_status|announcement|reminder|alert)$")
    title: str
    message: str
    link: Optional[str] = None
    priority: str = Field(default="normal", pattern="^(low|normal|high|urgent)$")


class NotificationResponse(BaseModel):
    """Notification response."""
    id: str = Field(..., alias="_id")
    user_id: str
    type: str
    title: str
    message: str
    link: Optional[str] = None
    priority: str
    read: bool = False
    created_at: datetime


class NotificationUpdate(BaseModel):
    """Update notification (mark as read)."""
    notification_id: str
    read: bool = True
