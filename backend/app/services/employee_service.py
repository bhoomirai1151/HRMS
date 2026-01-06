"""
employee_service.py - Employee Service

Business logic for employee operations.
"""

from app.models.employee import AttendanceRequest, LeaveRequestRequest
from fastapi import HTTPException, status
from datetime import datetime
from bson import ObjectId


class EmployeeService:
    """Employee service for managing profiles, attendance, and leaves."""
    
    def __init__(self, db):
        """
        Initialize employee service.
        
        Args:
            db: MongoDB database instance
        """
        self.db = db
        self.employees_collection = db["employees"]
        self.attendance_collection = db["attendance"]
        self.leave_requests_collection = db["leave_requests"]
    
    async def get_profile(self, employee_id: str) -> dict:
        """
        Get employee profile.
        
        Args:
            employee_id: Employee ID
            
        Returns:
            dict: Employee profile
            
        Raises:
            HTTPException: If employee not found
        """
        if not ObjectId.is_valid(employee_id):
            raise HTTPException(status_code=400, detail="Invalid employee ID")
        
        employee = await self.employees_collection.find_one({"_id": ObjectId(employee_id)})
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        return employee
    
    async def record_attendance(self, employee_id: str, attendance_data: AttendanceRequest) -> dict:
        """
        Record attendance.
        
        Args:
            employee_id: Employee ID
            attendance_data: Attendance information
            
        Returns:
            dict: Created attendance record
        """
        attendance = {
            "employee_id": ObjectId(employee_id),
            "date": attendance_data.date,
            "status": attendance_data.status,
            "notes": attendance_data.notes,
            "recorded_at": datetime.utcnow()
        }
        
        result = await self.attendance_collection.insert_one(attendance)
        attendance["_id"] = result.inserted_id
        return attendance
    
    async def get_attendance_records(self, employee_id: str, skip: int = 0, limit: int = 30) -> tuple:
        """
        Get attendance records for employee.
        
        Args:
            employee_id: Employee ID
            skip: Number to skip
            limit: Maximum to return
            
        Returns:
            tuple: (records list, total count)
        """
        records = await self.attendance_collection.find(
            {"employee_id": ObjectId(employee_id)}
        ).skip(skip).limit(limit).to_list(limit)
        
        total = await self.attendance_collection.count_documents(
            {"employee_id": ObjectId(employee_id)}
        )
        
        return records, total
    
    async def request_leave(self, employee_id: str, leave_data: LeaveRequestRequest) -> dict:
        """
        Request leave.
        
        Args:
            employee_id: Employee ID
            leave_data: Leave request information
            
        Returns:
            dict: Created leave request
        """
        leave_request = {
            "employee_id": ObjectId(employee_id),
            "start_date": leave_data.start_date,
            "end_date": leave_data.end_date,
            "leave_type": leave_data.leave_type,
            "reason": leave_data.reason,
            "status": "pending",
            "submitted_at": datetime.utcnow(),
            "approved_by": None
        }
        
        result = await self.leave_requests_collection.insert_one(leave_request)
        leave_request["_id"] = result.inserted_id
        return leave_request
    
    async def get_leave_requests(self, employee_id: str, skip: int = 0, limit: int = 20) -> tuple:
        """
        Get leave requests for employee.
        
        Args:
            employee_id: Employee ID
            skip: Number to skip
            limit: Maximum to return
            
        Returns:
            tuple: (requests list, total count)
        """
        requests = await self.leave_requests_collection.find(
            {"employee_id": ObjectId(employee_id)}
        ).skip(skip).limit(limit).to_list(limit)
        
        total = await self.leave_requests_collection.count_documents(
            {"employee_id": ObjectId(employee_id)}
        )
        
        return requests, total
    
    async def approve_leave_request(self, leave_id: str, hr_id: str) -> dict:
        """
        Approve leave request.
        
        Args:
            leave_id: Leave request ID
            hr_id: HR user ID
            
        Returns:
            dict: Updated leave request
        """
        if not ObjectId.is_valid(leave_id):
            raise HTTPException(status_code=400, detail="Invalid leave ID")
        
        result = await self.leave_requests_collection.find_one_and_update(
            {"_id": ObjectId(leave_id)},
            {
                "$set": {
                    "status": "approved",
                    "approved_by": ObjectId(hr_id)
                }
            },
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Leave request not found")
        
        return result
