"""
employee.py - Employee Portal Routes

API endpoints for employee operations:
- Profile management
- Attendance tracking
- Leave request management
"""

from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, File
from fastapi.responses import FileResponse
from app.database import get_database
from app.core.dependencies import get_current_employee
from app.models.employee import (
    EmployeeProfileResponse,
    AttendanceRequest,
    AttendanceResponse,
    LeaveRequestRequest,
    LeaveRequestResponse,
    UpdateProfileRequest,
    ChangePasswordRequest,
    DocumentResponse
)
from app.services.employee_service import EmployeeService
from app.utils.response import success_response
from bson import ObjectId
import logging
import os
import shutil
from datetime import datetime
from pathlib import Path

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/employee", tags=["Employee Management"])


@router.get("/profile", response_model=dict)
async def get_profile(
    employee_id: str = Query(default=None, description="Employee ID (user_id)"),
    db = Depends(get_database)
):
    """
    Get employee's profile.
    
    Args:
        employee_id: User ID to find employee by email
    
    Returns:
        dict: Employee profile data
    """
    try:
        employees_collection = db["employees"]
        users_collection = db["users"]
        
        # If employee_id provided, find user first then employee by email
        if employee_id:
            user = await users_collection.find_one({"_id": ObjectId(employee_id)})
            if not user:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="User not found"
                )
            
            employee = await employees_collection.find_one({"email": user["email"]})
            if not employee:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Employee not found"
                )
        else:
            # If no employee_id provided, get first employee
            employee = await employees_collection.find_one({})
            if not employee:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="No employees found"
                )
        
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
    Record attendance for current employee with check-in/check-out times.
    
    Returns:
        dict: Created or updated attendance record
    """
    try:
        service = EmployeeService(db)
        attendance = await service.record_attendance(
            attendance_data.employee_id,  # Requires employee_id in request body
            attendance_data
        )
        
        # Format check_in and check_out for response
        check_in_formatted = None
        check_out_formatted = None
        
        if attendance.get("check_in"):
            try:
                if hasattr(attendance["check_in"], 'isoformat'):
                    check_in_formatted = attendance["check_in"].isoformat()
                else:
                    check_in_formatted = str(attendance["check_in"])
            except:
                check_in_formatted = attendance.get("check_in")
        
        if attendance.get("check_out"):
            try:
                if hasattr(attendance["check_out"], 'isoformat'):
                    check_out_formatted = attendance["check_out"].isoformat()
                else:
                    check_out_formatted = str(attendance["check_out"])
            except:
                check_out_formatted = attendance.get("check_out")
        
        response = AttendanceResponse(
            _id=str(attendance["_id"]),
            employee_id=str(attendance["employee_id"]),
            date=str(attendance.get("date", "")),
            status=attendance["status"],
            notes=attendance.get("notes"),
            check_in=check_in_formatted,
            check_out=check_out_formatted,
            recorded_at=attendance.get("recorded_at")
        )
        
        return success_response(
            message="Attendance recorded successfully",
            data=response.model_dump(by_alias=True)
        )
    except ValueError as e:
        logger.error(f"Validation error recording attendance: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid attendance data: {str(e)}"
        )
    except Exception as e:
        import traceback
        logger.error(f"Failed to record attendance: {str(e)}")
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to record attendance: {str(e)}"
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
        
        attendance_list = []
        for record in records:
            # Format check_in and check_out for response
            check_in_formatted = None
            check_out_formatted = None
            
            if record.get("check_in"):
                try:
                    if hasattr(record["check_in"], 'isoformat'):
                        check_in_formatted = record["check_in"].isoformat()
                    else:
                        check_in_formatted = str(record["check_in"])
                except:
                    check_in_formatted = record.get("check_in")
            
            if record.get("check_out"):
                try:
                    if hasattr(record["check_out"], 'isoformat'):
                        check_out_formatted = record["check_out"].isoformat()
                    else:
                        check_out_formatted = str(record["check_out"])
                except:
                    check_out_formatted = record.get("check_out")
            
            attendance_response = AttendanceResponse(
                _id=str(record["_id"]),
                employee_id=str(record["employee_id"]),
                date=str(record.get("date", "")),
                status=record["status"],
                notes=record.get("notes"),
                check_in=check_in_formatted,
                check_out=check_out_formatted,
                recorded_at=record.get("recorded_at")
            )
            
            attendance_list.append(attendance_response.model_dump(by_alias=True))
        
        return success_response(
            message="Attendance records retrieved successfully",
            data={
                "records": attendance_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception as e:
        import traceback
        logger.error(f"Failed to retrieve attendance records: {str(e)}")
        logger.error(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve attendance records: {str(e)}"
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


@router.put("/profile", response_model=dict)
async def update_profile(
    profile_data: UpdateProfileRequest,
    db = Depends(get_database)
):
    """
    Update employee profile.
    
    Returns:
        dict: Updated profile data
    """
    try:
        employees_collection = db["employees"]
        users_collection = db["users"]
        
        logger.info(f"Attempting to update profile for employee_id: {profile_data.employee_id}")
        
        # Validate ObjectId
        if not ObjectId.is_valid(profile_data.employee_id):
            logger.error(f"Invalid ObjectId format: {profile_data.employee_id}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid employee ID format"
            )
        
        # First, find the user to get their email
        user = await users_collection.find_one({"_id": ObjectId(profile_data.employee_id)})
        if not user:
            logger.error(f"User not found with _id: {profile_data.employee_id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        logger.info(f"Found user: {user['email']}")
        
        # Find employee by email
        employee = await employees_collection.find_one({"email": user["email"]})
        if not employee:
            logger.error(f"Employee not found with email: {user['email']}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        logger.info(f"Found employee: {employee['full_name']}")
        
        # Build update data
        update_data = {}
        if profile_data.full_name is not None:
            update_data["full_name"] = profile_data.full_name
        if profile_data.email is not None:
            update_data["email"] = profile_data.email
        if profile_data.phone is not None:
            update_data["phone"] = profile_data.phone
        if profile_data.department is not None:
            update_data["department"] = profile_data.department
        if profile_data.position is not None:
            update_data["position"] = profile_data.position
        
        if not update_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No fields to update"
            )
        
        # Update employee
        result = await employees_collection.update_one(
            {"_id": employee["_id"]},
            {"$set": update_data}
        )
        
        if result.matched_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Failed to update employee"
            )
        
        # Get updated profile
        employee = await employees_collection.find_one({"_id": employee["_id"]})
        
        # Also update user collection if email or full_name changed
        if "email" in update_data or "full_name" in update_data:
            user_update = {}
            if "email" in update_data:
                user_update["email"] = update_data["email"]
            if "full_name" in update_data:
                user_update["full_name"] = update_data["full_name"]
            
            if user_update:
                await users_collection.update_one(
                    {"_id": user["_id"]},
                    {"$set": user_update}
                )
        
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
            message="Profile updated successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update profile: {str(e)}"
        )


@router.post("/change-password", response_model=dict)
async def change_password(
    password_data: ChangePasswordRequest,
    db = Depends(get_database)
):
    """
    Change employee password.
    
    Returns:
        dict: Success message
    """
    import base64
    
    try:
        users_collection = db["users"]
        
        # Get user directly by user_id
        user = await users_collection.find_one({"_id": ObjectId(password_data.employee_id)})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Verify current password
        stored_password = base64.b64decode(user["password"]).decode('utf-8')
        if stored_password != password_data.current_password:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Current password is incorrect"
            )
        
        # Update password
        new_password_encoded = base64.b64encode(password_data.new_password.encode('utf-8')).decode('utf-8')
        await users_collection.update_one(
            {"_id": user["_id"]},
            {"$set": {"password": new_password_encoded}}
        )
        
        return success_response(
            message="Password changed successfully",
            data={}
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to change password: {str(e)}"
        )


@router.get("/documents", response_model=dict)
async def get_documents(
    employee_id: str = Query(default=None, description="Employee ID (user_id)"),
    db = Depends(get_database)
):
    """
    Get employee's documents.
    
    Args:
        employee_id: User ID to find employee documents
    
    Returns:
        dict: List of employee documents
    """
    try:
        documents_collection = db["documents"]
        users_collection = db["users"]
        employees_collection = db["employees"]
        
        # Find user by user_id
        user = await users_collection.find_one({"_id": ObjectId(employee_id)})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Find employee by user's email
        employee = await employees_collection.find_one({"email": user["email"]})
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Get all documents for this employee
        documents = await documents_collection.find(
            {"employee_id": str(employee["_id"])}
        ).sort("uploaded_at", -1).to_list(length=100)
        
        # Convert ObjectId to string for JSON serialization
        for doc in documents:
            doc["_id"] = str(doc["_id"])
            if "employee_id" in doc:
                doc["employee_id"] = str(doc["employee_id"])
        
        return success_response(
            message="Documents retrieved successfully",
            data={"documents": documents}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching documents: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch documents: {str(e)}"
        )


@router.post("/upload-document", response_model=dict)
async def upload_document(
    file: UploadFile = File(...),
    employee_id: str = Query(...),
    category: str = Query(...),
    db = Depends(get_database)
):
    """
    Upload a document for an employee.
    
    Args:
        file: The file to upload
        employee_id: User ID
        category: Document category
    
    Returns:
        dict: Uploaded document details
    """
    try:
        users_collection = db["users"]
        employees_collection = db["employees"]
        documents_collection = db["documents"]
        
        # Find user and employee
        user = await users_collection.find_one({"_id": ObjectId(employee_id)})
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        employee = await employees_collection.find_one({"email": user["email"]})
        if not employee:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Employee not found"
            )
        
        # Create uploads directory if it doesn't exist
        upload_dir = Path("uploads/documents")
        upload_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate unique filename
        file_extension = Path(file.filename).suffix
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        unique_filename = f"{employee['_id']}_{timestamp}{file_extension}"
        file_path = upload_dir / unique_filename
        
        # Save file
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Get file size
        file_size_bytes = os.path.getsize(file_path)
        if file_size_bytes < 1024:
            file_size = f"{file_size_bytes} B"
        elif file_size_bytes < 1024 * 1024:
            file_size = f"{file_size_bytes / 1024:.1f} KB"
        else:
            file_size = f"{file_size_bytes / (1024 * 1024):.1f} MB"
        
        # Create document record
        document_data = {
            "employee_id": str(employee["_id"]),
            "name": file.filename,
            "category": category,
            "file_url": f"/uploads/documents/{unique_filename}",
            "file_size": file_size,
            "file_type": file_extension.lstrip("."),
            "uploaded_by": "Employee",
            "uploaded_at": datetime.utcnow()
        }
        
        result = await documents_collection.insert_one(document_data)
        document_data["_id"] = str(result.inserted_id)
        
        return success_response(
            message="Document uploaded successfully",
            data={"document": document_data}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error uploading document: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload document: {str(e)}"
        )


@router.get("/download-document/{filename}")
async def download_document(filename: str):
    """
    Download a document file.
    
    Args:
        filename: The filename to download
    
    Returns:
        FileResponse: The file
    """
    try:
        file_path = Path("uploads/documents") / filename
        
        if not file_path.exists():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="File not found"
            )
        
        return FileResponse(
            path=str(file_path),
            filename=filename,
            media_type="application/octet-stream"
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error downloading document: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to download document: {str(e)}"
        )


@router.get("/onboarding/status")
async def get_onboarding_status(
    employee_id: str = Query(..., description="Employee ID"),
    db = Depends(get_database)
):
    """
    Get employee's onboarding status.
    
    Args:
        employee_id: Employee ID
    
    Returns:
        dict: Onboarding status with tasks, progress, and probation info
    """
    try:
        onboarding_collection = db["onboarding"]
        
        # Find onboarding record for employee
        onboarding = onboarding_collection.find_one({"employee_id": employee_id})
        
        if not onboarding:
            return success_response(
                data=None,
                message="No onboarding record found"
            )
        
        # Remove MongoDB _id field
        if "_id" in onboarding:
            del onboarding["_id"]
        
        return success_response(
            data=onboarding,
            message="Onboarding status retrieved successfully"
        )
    
    except Exception as e:
        logger.error(f"Error fetching onboarding status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch onboarding status: {str(e)}"
        )


@router.post("/onboarding/task")
async def complete_onboarding_task(
    task_data: dict,
    db = Depends(get_database)
):
    """
    Mark an onboarding task as complete.
    
    Args:
        task_data: Contains employee_id and task_id
    
    Returns:
        dict: Updated onboarding data
    """
    try:
        employee_id = task_data.get("employee_id")
        task_id = task_data.get("task_id")
        
        if not employee_id or not task_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="employee_id and task_id are required"
            )
        
        onboarding_collection = db["onboarding"]
        
        # Find the onboarding record
        onboarding = onboarding_collection.find_one({"employee_id": employee_id})
        
        if not onboarding:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Onboarding record not found"
            )
        
        # Update the specific task
        tasks = onboarding.get("tasks", [])
        task_updated = False
        
        for task in tasks:
            if task.get("id") == task_id:
                task["completed"] = True
                task_updated = True
                break
        
        if not task_updated:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found"
            )
        
        # Recalculate tasks_completed count
        tasks_completed = sum(1 for task in tasks if task.get("completed"))
        
        # Update the onboarding record
        result = onboarding_collection.update_one(
            {"employee_id": employee_id},
            {
                "$set": {
                    "tasks": tasks,
                    "tasks_completed": tasks_completed
                }
            }
        )
        
        if result.modified_count == 0:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update task"
            )
        
        return success_response(
            data={"tasks_completed": tasks_completed},
            message="Task completed successfully"
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error completing task: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to complete task: {str(e)}"
        )
