"""
notification_service.py - Notification Service

Business logic for notification system.
"""

from datetime import datetime
from bson import ObjectId
from typing import List, Dict


class NotificationService:
    """Service for notification operations."""
    
    @staticmethod
    async def create_notification(db, notification_data: dict) -> str:
        """
        Create a new notification.
        
        Args:
            db: Database instance
            notification_data: Notification data
            
        Returns:
            str: Created notification ID
        """
        collection = db["notifications"]
        
        notification = {
            "user_id": ObjectId(notification_data["user_id"]),
            "type": notification_data["type"],
            "title": notification_data["title"],
            "message": notification_data["message"],
            "link": notification_data.get("link"),
            "priority": notification_data.get("priority", "normal"),
            "read": False,
            "created_at": datetime.utcnow()
        }
        
        result = await collection.insert_one(notification)
        return str(result.inserted_id)
    
    @staticmethod
    async def get_user_notifications(db, user_id: str, unread_only: bool = False) -> List[Dict]:
        """
        Get notifications for a user.
        
        Args:
            db: Database instance
            user_id: User ID
            unread_only: If True, return only unread notifications
            
        Returns:
            List of notifications
        """
        collection = db["notifications"]
        
        query = {"user_id": ObjectId(user_id)}
        if unread_only:
            query["read"] = False
        
        cursor = collection.find(query).sort("created_at", -1).limit(50)
        notifications = await cursor.to_list(length=50)
        
        # Format notifications
        formatted_notifications = []
        for notif in notifications:
            formatted_notifications.append({
                "_id": str(notif["_id"]),
                "user_id": str(notif["user_id"]),
                "type": notif["type"],
                "title": notif["title"],
                "message": notif["message"],
                "link": notif.get("link"),
                "priority": notif.get("priority", "normal"),
                "read": notif.get("read", False),
                "created_at": notif["created_at"].isoformat()
            })
        
        return formatted_notifications
    
    @staticmethod
    async def mark_as_read(db, notification_id: str) -> bool:
        """
        Mark notification as read.
        
        Args:
            db: Database instance
            notification_id: Notification ID
            
        Returns:
            bool: True if updated successfully
        """
        collection = db["notifications"]
        
        result = await collection.update_one(
            {"_id": ObjectId(notification_id)},
            {"$set": {"read": True, "read_at": datetime.utcnow()}}
        )
        
        return result.modified_count > 0
    
    @staticmethod
    async def mark_all_as_read(db, user_id: str) -> int:
        """
        Mark all notifications as read for a user.
        
        Args:
            db: Database instance
            user_id: User ID
            
        Returns:
            int: Number of notifications marked as read
        """
        collection = db["notifications"]
        
        result = await collection.update_many(
            {"user_id": ObjectId(user_id), "read": False},
            {"$set": {"read": True, "read_at": datetime.utcnow()}}
        )
        
        return result.modified_count
    
    @staticmethod
    async def get_unread_count(db, user_id: str) -> int:
        """
        Get count of unread notifications.
        
        Args:
            db: Database instance
            user_id: User ID
            
        Returns:
            int: Unread notification count
        """
        collection = db["notifications"]
        count = await collection.count_documents({
            "user_id": ObjectId(user_id),
            "read": False
        })
        return count
    
    @staticmethod
    async def create_leave_status_notification(
        db, 
        user_id: str, 
        leave_type: str, 
        status: str,
        start_date: str,
        end_date: str,
        approved_by: str = None
    ):
        """
        Create a notification for leave status update.
        
        Args:
            db: Database instance
            user_id: Employee user ID
            leave_type: Type of leave
            status: New status (approved/rejected/pending)
            start_date: Leave start date
            end_date: Leave end date
            approved_by: Name of approver
        """
        status_messages = {
            "approved": f"Your {leave_type} leave request from {start_date} to {end_date} has been approved!",
            "rejected": f"Your {leave_type} leave request from {start_date} to {end_date} has been rejected.",
            "pending": f"Your {leave_type} leave request from {start_date} to {end_date} is pending approval."
        }
        
        notification_data = {
            "user_id": user_id,
            "type": "leave_status",
            "title": f"Leave Request {status.title()}",
            "message": status_messages.get(status, "Leave status updated"),
            "link": "/employee/leaves",
            "priority": "high" if status == "rejected" else "normal"
        }
        
        await NotificationService.create_notification(db, notification_data)
