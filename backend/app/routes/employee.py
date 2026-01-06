"""
employee.py - Employee Portal Routes

API endpoints for employee operations:
- Profile management
- Attendance tracking
- Leave request management
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.database import get_database
from app.core.dependencies import get_current_employee
from app.models.employee import (
    EmployeeProfileResponse,
    AttendanceRequest,
    AttendanceResponse,
    LeaveRequestRequest,
    LeaveRequestResponse
)
from app.services.employee_service import EmployeeService
from app.utils.response import success_response
from bson import ObjectId

router = APIRouter(prefix="/api/employee", tags=["Employee Management"])


@router.get("/profile", response_model=dict)
async def get_profile(
    employee_id: str = Query(..., description="Employee ID"),
    db = Depends(get_database)
):
    """
    Get employee's profile.
    
    Args:
        employee_id: Employee ID
    
    Returns:
        dict: Employee profile data
    """
    try:
        service = EmployeeService(db)
        employee = await service.get_profile(employee_id)
        
        response = EmployeeProfileResponse(
            _id=str(employee["_id"]),
            email=employee["email"],
            full_name=employee["full_name"],
            department=employee["department"],
            position=employee["position"],
            phone=employee.get("phone"),
            hire_date=employee.get("hire_date")
        )
        
        return success_response(
            message="Profile retrieved successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve profile"
        )


@router.post("/attendance", response_model=dict)
async def record_attendance(
    attendance_data: AttendanceRequest,
    db = Depends(get_database)
):
    """
    Record attendance for current employee.
    
    Returns:
        dict: Created attendance record
    """
    try:
        service = EmployeeService(db)
        attendance = await service.record_attendance(
            attendance_data.employee_id,  # Now requires employee_id in request body
            attendance_data
        )
        
        response = AttendanceResponse(
            _id=str(attendance["_id"]),
            employee_id=str(attendance["employee_id"]),
            date=attendance["date"],
            status=attendance["status"],
            notes=attendance.get("notes"),
            recorded_at=attendance.get("recorded_at")
        )
        
        return success_response(
            message="Attendance recorded successfully",
            data=response.model_dump(by_alias=True)
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to record attendance"
        )


@router.get("/attendance", response_model=dict)
async def get_attendance(
    employee_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(30, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get employee's attendance records.
    
    Returns:
        dict: List of attendance records
    """
    try:
        service = EmployeeService(db)
        records, total = await service.get_attendance_records(
            employee_id,
            skip,
            limit
        )
        
        attendance_list = [
            AttendanceResponse(
                _id=str(record["_id"]),
                employee_id=str(record["employee_id"]),
                date=record["date"],
                status=record["status"],
                notes=record.get("notes"),
                recorded_at=record.get("recorded_at")
            ).model_dump(by_alias=True)
            for record in records
        ]
        
        return success_response(
            message="Attendance records retrieved successfully",
            data={
                "records": attendance_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve attendance records"
        )


@router.post("/leave-request", response_model=dict)
async def request_leave(
    leave_data: LeaveRequestRequest,
    db = Depends(get_database)
):
    """
    Submit a leave request.
    
    Returns:
        dict: Created leave request
    """
    try:
        service = EmployeeService(db)
        leave_request = await service.request_leave(
            leave_data.employee_id,  # Now requires employee_id in request body
            leave_data
        )
        
        response = LeaveRequestResponse(
            _id=str(leave_request["_id"]),
            employee_id=str(leave_request["employee_id"]),
            start_date=leave_request["start_date"],
            end_date=leave_request["end_date"],
            leave_type=leave_request["leave_type"],
            reason=leave_request["reason"],
            status=leave_request["status"],
            submitted_at=leave_request.get("submitted_at"),
            approved_by=str(leave_request["approved_by"]) if leave_request.get("approved_by") else None
        )
        
        return success_response(
            message="Leave request submitted successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit leave request"
        )


@router.get("/leave-requests", response_model=dict)
async def get_leave_requests(
    employee_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get employee's leave requests.
    
    Returns:
        dict: List of leave requests
    """
    try:
        service = EmployeeService(db)
        requests, total = await service.get_leave_requests(
            employee_id,
            skip,
            limit
        )
        
        leave_list = [
            LeaveRequestResponse(
                _id=str(req["_id"]),
                employee_id=str(req["employee_id"]),
                start_date=req["start_date"],
                end_date=req["end_date"],
                leave_type=req["leave_type"],
                reason=req["reason"],
                status=req["status"],
                submitted_at=req.get("submitted_at"),
                approved_by=str(req["approved_by"]) if req.get("approved_by") else None
            ).model_dump(by_alias=True)
            for req in requests
        ]
        
        return success_response(
            message="Leave requests retrieved successfully",
            data={
                "requests": leave_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve leave requests"
        )
