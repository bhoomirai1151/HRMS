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
        Record attendance with check-in/check-out times.
        
        Args:
            employee_id: Employee ID
            attendance_data: Attendance information
            
        Returns:
            dict: Created or updated attendance record
        """
        from datetime import timedelta
        
        try:
            # Convert employee_id to ObjectId
            emp_obj_id = ObjectId(employee_id)
        except Exception as e:
            raise ValueError(f"Invalid employee_id format: {str(e)}")
        
        # Parse check_in and check_out if provided
        check_in = None
        check_out = None
        
        if attendance_data.check_in:
            try:
                # Parse UTC timestamp and convert to local timezone
                check_in_utc = datetime.fromisoformat(attendance_data.check_in.replace('Z', '+00:00'))
                # Convert to local timezone and store as naive datetime
                check_in = check_in_utc.astimezone().replace(tzinfo=None)
            except Exception as e:
                check_in = attendance_data.check_in
        
        if attendance_data.check_out:
            try:
                # Parse UTC timestamp and convert to local timezone
                check_out_utc = datetime.fromisoformat(attendance_data.check_out.replace('Z', '+00:00'))
                # Convert to local timezone and store as naive datetime
                check_out = check_out_utc.astimezone().replace(tzinfo=None)
            except Exception as e:
                check_out = attendance_data.check_out
        
        # Try to find existing record for the day
        try:
            date_obj = datetime.strptime(attendance_data.date, "%Y-%m-%d")
        except Exception as e:
            raise ValueError(f"Invalid date format. Expected YYYY-MM-DD, got: {attendance_data.date}")
        
        date_start = date_obj
        date_end = date_obj + timedelta(days=1)
        
        existing = await self.attendance_collection.find_one({
            "employee_id": emp_obj_id,
            "date": {"$gte": date_start, "$lt": date_end}
        })
        
        attendance_record = {
            "employee_id": emp_obj_id,
            "date": date_obj,
            "status": attendance_data.status,
            "notes": attendance_data.notes or "",
            "check_in": check_in,
            "check_out": check_out,
            "recorded_at": datetime.utcnow()
        }
        
        if existing:
            # Update existing record - merge check_in/check_out
            if check_in and not existing.get("check_in"):
                attendance_record["check_in"] = check_in
            elif existing.get("check_in"):
                attendance_record["check_in"] = existing.get("check_in")
            
            if check_out:
                attendance_record["check_out"] = check_out
            elif existing.get("check_out"):
                attendance_record["check_out"] = existing.get("check_out")
            
            await self.attendance_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": attendance_record}
            )
            attendance_record["_id"] = existing["_id"]
        else:
            # Create new record
            result = await self.attendance_collection.insert_one(attendance_record)
            attendance_record["_id"] = result.inserted_id
        
        return attendance_record
    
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
