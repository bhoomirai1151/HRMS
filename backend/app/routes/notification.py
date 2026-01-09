"""
notification.py - Notification Routes

API endpoints for notification management.
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.database import get_database
from app.services.notification_service import NotificationService
from app.utils.response import success_response
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])


@router.get("/", response_model=dict)
async def get_notifications(
    user_id: str = Query(..., description="User ID"),
    unread_only: bool = Query(default=False, description="Get only unread notifications"),
    db = Depends(get_database)
):
    """
    Get notifications for a user.
    
    Args:
        user_id: User ID
        unread_only: If True, return only unread notifications
    
    Returns:
        dict: Notifications list
    """
    try:
        notifications = await NotificationService.get_user_notifications(
            db, user_id, unread_only
        )
        
        return success_response(
            message="Notifications retrieved successfully",
            data={"notifications": notifications}
        )
    except Exception as e:
        logger.error(f"Failed to get notifications: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve notifications: {str(e)}"
        )


@router.get("/count", response_model=dict)
async def get_unread_count(
    user_id: str = Query(..., description="User ID"),
    db = Depends(get_database)
):
    """
    Get count of unread notifications.
    
    Args:
        user_id: User ID
    
    Returns:
        dict: Unread count
    """
    try:
        count = await NotificationService.get_unread_count(db, user_id)
        
        return success_response(
            message="Unread count retrieved successfully",
            data={"unread_count": count}
        )
    except Exception as e:
        logger.error(f"Failed to get unread count: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve unread count: {str(e)}"
        )


@router.post("/mark-read/{notification_id}", response_model=dict)
async def mark_notification_as_read(
    notification_id: str,
    db = Depends(get_database)
):
    """
    Mark a notification as read.
    
    Args:
        notification_id: Notification ID
    
    Returns:
        dict: Success message
    """
    try:
        success = await NotificationService.mark_as_read(db, notification_id)
        
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Notification not found"
            )
        
        return success_response(
            message="Notification marked as read",
            data={"notification_id": notification_id}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to mark notification as read: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to mark notification as read: {str(e)}"
        )


@router.post("/mark-all-read", response_model=dict)
async def mark_all_as_read(
    user_id: str = Query(..., description="User ID"),
    db = Depends(get_database)
):
    """
    Mark all notifications as read for a user.
    
    Args:
        user_id: User ID
    
    Returns:
        dict: Success message with count
    """
    try:
        count = await NotificationService.mark_all_as_read(db, user_id)
        
        return success_response(
            message=f"{count} notifications marked as read",
            data={"marked_count": count}
        )
    except Exception as e:
        logger.error(f"Failed to mark all as read: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to mark all as read: {str(e)}"
        )
