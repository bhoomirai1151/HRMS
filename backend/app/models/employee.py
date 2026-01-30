"""
employee.py - Employee Models

Pydantic schemas for employee operations.
"""

from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class AttendanceRequest(BaseModel):
    """Attendance recording request."""
    employee_id: str
    date: str
    status: str = Field(..., pattern="^(present|absent|late|half_day)$")
    notes: Optional[str] = None
    check_in: Optional[str] = None  # ISO format datetime string
    check_out: Optional[str] = None  # ISO format datetime string


class AttendanceResponse(BaseModel):
    """Attendance response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    date: str
    status: str
    notes: Optional[str] = None
    check_in: Optional[str] = None
    check_out: Optional[str] = None
    recorded_at: Optional[datetime] = None


class LeaveRequestRequest(BaseModel):
    """Leave request submission."""
    employee_id: str
    start_date: str
    end_date: str
    leave_type: str = Field(..., pattern="^(sick|casual|earned)$")
    reason: str


class LeaveRequestResponse(BaseModel):
    """Leave request response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    start_date: str
    end_date: str
    leave_type: str
    reason: str
    status: str = "pending"
    submitted_at: Optional[datetime] = None
    approved_by: Optional[str] = None


class EmployeeProfileResponse(BaseModel):
    """Employee profile response."""
    id: str = Field(..., alias="_id")
    email: str
    full_name: str
    department: str
    position: str
    phone: Optional[str] = None
    hire_date: Optional[str] = None


class UpdateProfileRequest(BaseModel):
    """Update employee profile request."""
    employee_id: str
    full_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    position: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    """Change password request."""
    employee_id: str
    current_password: str
    new_password: str


class DocumentResponse(BaseModel):
    """Document response."""
    id: str = Field(..., alias="_id")
    employee_id: str
    name: str
    category: str
    file_url: str
    file_size: str
    file_type: str
    uploaded_by: str
    uploaded_at: datetime
