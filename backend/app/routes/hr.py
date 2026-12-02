"""
hr.py - HR Management Routes

Employee management, job posting, and candidate management endpoints.
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.database import get_database
from app.core.dependencies import get_current_hr
from app.models.hr import (
    EmployeeCreateRequest,
    EmployeeResponse,
    JobPostingRequest,
    JobPostingResponse,
    CandidateApplicationResponse
)
from app.services.hr_service import HRService
from app.utils.response import success_response
from bson import ObjectId
from pydantic import ValidationError

logger = logging.getLogger(__name__)
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/hr", tags=["HR Management"])


@router.post("/employees", response_model=dict)
async def create_employee(
    employee_data: EmployeeCreateRequest,
    db = Depends(get_database)
):
    """
    Create new employee.
    
    Args:
        employee_data: Employee information
        db: Database instance
        
    Returns:
        dict: Created employee
    """
    try:
        service = HRService(db)
        employee = await service.create_employee(employee_data)
        
        response = EmployeeResponse(
            _id=str(employee["_id"]),
            email=employee["email"],
            full_name=employee["full_name"],
            department=employee["department"],
            position=employee["position"],
            phone=employee.get("phone"),
            hire_date=employee.get("hire_date")
        )
        
        return success_response(
            message="Employee created successfully",
            data=response.model_dump(by_alias=True)
        )
    except ValidationError as e:
        raise HTTPException(status_code=422, detail=e.errors())
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/employees", response_model=dict)
async def get_employees(
    skip: int = Query(0, ge=0),
    limit: int = Query(30, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get paginated list of employees.
    
    Args:
        skip: Number of records to skip
        limit: Maximum records to return
        db: Database instance
        
    Returns:
        dict: List of employees with pagination
    """
    try:
        service = HRService(db)
        employees, total = await service.get_all_employees(skip, limit)
        
        emp_list = [
            EmployeeResponse(
                _id=str(emp["_id"]),
                email=emp["email"],
                full_name=emp["full_name"],
                department=emp["department"],
                position=emp["position"],
                phone=emp.get("phone"),
                hire_date=emp.get("hire_date")
            ).model_dump(by_alias=True)
            for emp in employees
        ]
        
        return success_response(
            message="Employees retrieved successfully",
            data={
                "employees": emp_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve employees"
        )


@router.get("/employees/{employee_id}", response_model=dict)
async def get_employee(
    employee_id: str,
    db = Depends(get_database)
):
    """
    Get employee details.
    
    Args:
        employee_id: Employee ID
        db: Database instance
        
    Returns:
        dict: Employee details
    """
    try:
        service = HRService(db)
        employee = await service.get_employee_by_id(employee_id)
        
        response = EmployeeResponse(
            _id=str(employee["_id"]),
            email=employee["email"],
            full_name=employee["full_name"],
            department=employee["department"],
            position=employee["position"],
            phone=employee.get("phone"),
            hire_date=employee.get("hire_date")
        )
        
        return success_response(
            message="Employee retrieved successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve employee"
        )


@router.post("/jobs", response_model=dict)
async def create_job_posting(
    job_data: JobPostingRequest,
    db = Depends(get_database)
):
    """
    Create job posting.
    
    Args:
        job_data: Job posting details
        db: Database instance
        
    Returns:
        dict: Created job posting
    """
    try:
        service = HRService(db)
        job = await service.create_job_posting(job_data)
        
        response = JobPostingResponse(
            _id=str(job["_id"]),
            id=job["id"],
            title=job["title"],
            department=job["department"],
            location=job["location"],
            type=job["type"],
            description=job["description"],
            requirements=job["requirements"],
            responsibilities=job["responsibilities"],
            salary_range=job.get("salary_range"),
            posted_date=job["posted_date"],
            status=job["status"]
        )
        
        return success_response(
            message="Job posting created successfully",
            data=response.model_dump(by_alias=True)
        )
    except Exception as e:
        logger.error(f"Failed to create job posting: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create job posting: {str(e)}"
        )


@router.get("/jobs/{job_id}/status", response_model=dict)
async def get_job_posting_status(
    job_id: str,
    db = Depends(get_database)
):
    """
    Get job posting status.
    
    Args:
        job_id: Job posting ID (can be MongoDB _id or custom id)
        db: Database instance
        
    Returns:
        dict: Job posting status details
    """
    logger.info(f"Fetching job posting status for job_id: {job_id}")
    try:
        service = HRService(db)
        job = await service.get_job_posting_status(job_id)
        
        response = JobPostingResponse(
            _id=str(job["_id"]),
            id=job["id"],
            title=job["title"],
            department=job["department"],
            location=job.get("location", ""),
            type=job.get("type", ""),
            description=job["description"],
            requirements=job["requirements"],
            responsibilities=job.get("responsibilities", ""),
            salary_range=job.get("salary_range"),
            posted_date=job["posted_date"],
            status=job["status"]
        )
        
        logger.info(f"Successfully retrieved job posting status for job_id: {job_id}")
        return success_response(
            message="Job posting status retrieved successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException as e:
        logger.error(f"HTTPException while fetching job posting status: {e.detail}")
        raise
    except Exception as e:
        logger.error(f"Failed to retrieve job posting status for job_id: {job_id}, Error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve job posting status"
        )


@router.get("/jobs", response_model=dict)
async def get_job_postings(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get paginated job postings.
    
    Args:
        skip: Number to skip
        limit: Maximum to return
        db: Database instance
        
    Returns:
        dict: List of job postings
    """
    try:
        service = HRService(db)
        jobs, total = await service.get_all_job_postings(skip, limit)
        
        job_list = [
            JobPostingResponse(
                _id=str(job["_id"]),
                id=job["id"],
                title=job["title"],
                department=job["department"],
                location=job.get("location", ""),
                type=job.get("type", ""),
                description=job["description"],
                requirements=job["requirements"],
                responsibilities=job.get("responsibilities", ""),
                salary_range=job.get("salary_range"),
                posted_date=job["posted_date"],
                status=job["status"]
            ).model_dump(by_alias=True)
            for job in jobs
        ]
        
        return success_response(
            message="Job postings retrieved successfully",
            data={
                "jobs": job_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve job postings"
        )


@router.get("/candidates", response_model=dict)
async def get_candidates(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get all candidates with applications.
    
    Args:
        skip: Number to skip
        limit: Maximum to return
        db: Database instance
        
    Returns:
        dict: List of candidates
    """
    try:
        service = HRService(db)
        candidates, total = await service.get_all_candidates(skip, limit)
        
        return success_response(
            message="Candidates retrieved successfully",
            data={
                "candidates": candidates,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve candidates"
        )


@router.get("/candidate-users", response_model=dict)
async def get_candidate_users(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=200),
    db = Depends(get_database)
):
    """
    Get all registered candidate users.
    
    Args:
        skip: Number to skip
        limit: Maximum to return
        db: Database instance
        
    Returns:
        dict: List of candidate users
    """
    try:
        users_collection = db["users"]
        applications_collection = db["job_applications"]
        
        # Get all candidate users
        query = {"role": "candidate"}
        total = await users_collection.count_documents(query)
        cursor = users_collection.find(query).skip(skip).limit(limit).sort("created_at", -1)
        users = await cursor.to_list(length=limit)
        
        # Enrich with application count
        candidates_list = []
        for user in users:
            # Count applications for this candidate
            app_count = await applications_collection.count_documents({"candidate_id": user["_id"]})
            
            candidates_list.append({
                "_id": str(user["_id"]),
                "full_name": user.get("full_name", ""),
                "email": user.get("email", ""),
                "phone": user.get("phone", ""),
                "experience": user.get("experience", 0),
                "application_count": app_count,
                "created_at": user.get("created_at", "").isoformat() if hasattr(user.get("created_at"), 'isoformat') else str(user.get("created_at", ""))
            })
        
        return success_response(
            message="Candidate users retrieved successfully",
            data={
                "candidates": candidates_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception as e:
        logger.error(f"Failed to get candidate users: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve candidate users: {str(e)}"
        )


@router.get("/candidate-users/{candidate_id}", response_model=dict)
async def get_candidate_profile(
    candidate_id: str,
    db = Depends(get_database)
):
    """
    Get a specific candidate profile by ID.
    
    Args:
        candidate_id: The candidate user ID
        db: Database instance
        
    Returns:
        dict: Candidate profile details
    """
    try:
        users_collection = db["users"]
        applications_collection = db["job_applications"]
        
        # Get candidate user by ID
        try:
            user = await users_collection.find_one({
                "_id": ObjectId(candidate_id),
                "role": "candidate"
            })
        except Exception:
            user = None
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Candidate not found"
            )
        
        # Count applications for this candidate
        app_count = await applications_collection.count_documents({"candidate_id": user["_id"]})
        
        candidate_data = {
            "_id": str(user["_id"]),
            "full_name": user.get("full_name", ""),
            "email": user.get("email", ""),
            "phone": user.get("phone", ""),
            "experience": user.get("experience", 0),
            "skills": user.get("skills", ""),
            "current_company": user.get("current_company", ""),
            "cover_letter": user.get("cover_letter", ""),
            "position": user.get("position", ""),
            "application_count": app_count,
            "status": user.get("status", "Active"),
            "created_at": user.get("created_at", "").isoformat() if hasattr(user.get("created_at"), 'isoformat') else str(user.get("created_at", ""))
        }
        
        return success_response(
            message="Candidate profile retrieved successfully",
            data=candidate_data
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get candidate profile: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve candidate profile: {str(e)}"
        )


@router.get("/leave-requests", response_model=dict)
async def get_leave_requests(
    status_filter: str = Query(None, alias="status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get all leave requests for HR to review.
    
    Args:
        status_filter: Filter by status (pending, approved, rejected)
        skip: Number to skip
        limit: Maximum to return
        db: Database instance
        
    Returns:
        dict: List of leave requests
    """
    try:
        leave_requests_collection = db["leave_requests"]
        
        # Build query
        query = {}
        if status_filter:
            query["status"] = status_filter.lower()
        
        # Get total count
        total = await leave_requests_collection.count_documents(query)
        
        # Get leave requests with employee information
        pipeline = [
            {"$match": query},
            {
                "$lookup": {
                    "from": "users",
                    "localField": "employee_id", 
                    "foreignField": "_id",
                    "as": "employee_info"
                }
            },
            {"$unwind": {"path": "$employee_info", "preserveNullAndEmptyArrays": True}},
            {"$sort": {"submitted_at": -1}},
            {"$skip": skip},
            {"$limit": limit}
        ]
        
        cursor = leave_requests_collection.aggregate(pipeline)
        leave_requests = await cursor.to_list(length=None)
        
        # Format response
        formatted_requests = []
        for req in leave_requests:
            # Calculate days between start and end date
            start_date = req["start_date"]
            end_date = req["end_date"]
            if hasattr(start_date, 'date'):
                start_date = start_date.date()
            if hasattr(end_date, 'date'):
                end_date = end_date.date()
            
            from datetime import datetime
            if isinstance(start_date, str):
                start_date = datetime.fromisoformat(start_date.replace('Z', '+00:00')).date()
            if isinstance(end_date, str):
                end_date = datetime.fromisoformat(end_date.replace('Z', '+00:00')).date()
                
            days = (end_date - start_date).days + 1
            
            formatted_requests.append({
                "_id": str(req["_id"]),
                "employee_id": str(req["employee_id"]),
                "employee": {
                    "full_name": req.get("employee_info", {}).get("full_name", "Unknown Employee"),
                    "email": req.get("employee_info", {}).get("email", ""),
                    "department": req.get("employee_info", {}).get("department", "N/A"),
                    "employee_id": req.get("employee_info", {}).get("employee_id", "")
                } if req.get("employee_info") else {"full_name": "Unknown Employee", "email": "", "department": "N/A", "employee_id": ""},
                "leave_type": req["leave_type"],
                "start_date": req["start_date"].isoformat() if hasattr(req["start_date"], 'isoformat') else str(req["start_date"]),
                "end_date": req["end_date"].isoformat() if hasattr(req["end_date"], 'isoformat') else str(req["end_date"]),
                "days": days,
                "reason": req.get("reason", ""),
                "status": req["status"],
                "created_at": req.get("submitted_at").isoformat() if hasattr(req.get("submitted_at"), 'isoformat') else str(req.get("submitted_at", ""))
            })
        
        return success_response(
            message="Leave requests retrieved successfully",
            data={
                "leave_requests": formatted_requests,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception as e:
        logger.error(f"Failed to get leave requests: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve leave requests: {str(e)}"
        )


@router.put("/leave-requests/{leave_id}/status", response_model=dict)
async def update_leave_status(
    leave_id: str,
    new_status: str = Query(..., regex="^(approved|rejected)$"),
    db = Depends(get_database)
):
    """
    Approve or reject a leave request.
    
    Args:
        leave_id: Leave request ID
        new_status: New status (approved or rejected)
        db: Database instance
        
    Returns:
        dict: Updated leave request
    """
    try:
        from app.services.notification_service import NotificationService
        
        leave_requests_collection = db["leave_requests"]
        users_collection = db["users"]
        
        # Get leave request before updating
        leave_request = await leave_requests_collection.find_one({"_id": ObjectId(leave_id)})
        
        if not leave_request:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Leave request not found"
            )
        
        # Update leave request
        result = await leave_requests_collection.update_one(
            {"_id": ObjectId(leave_id)},
            {"$set": {"status": new_status.lower()}}
        )
        
        # Get updated leave request
        updated_leave = await leave_requests_collection.find_one({"_id": ObjectId(leave_id)})
        
        # Get user details for notification
        user = await users_collection.find_one({"_id": leave_request["employee_id"]})
        
        if user:
            # Create notification for employee
            await NotificationService.create_leave_status_notification(
                db=db,
                user_id=str(leave_request["employee_id"]),
                leave_type=leave_request["leave_type"],
                status=new_status.lower(),
                start_date=str(leave_request["start_date"]),
                end_date=str(leave_request["end_date"])
            )
        
        return success_response(
            message=f"Leave request {new_status}",
            data={
                "_id": str(updated_leave["_id"]),
                "status": updated_leave["status"]
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update leave status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update leave status: {str(e)}"
        )

@router.get("/attendance", response_model=dict)
async def get_all_attendance(
    date: str = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get attendance records for all employees.
    
    Args:
        date: Filter by specific date (YYYY-MM-DD)
        skip: Number to skip
        limit: Maximum to return
        db: Database instance
        
    Returns:
        dict: List of attendance records
    """
    try:
        attendance_collection = db["attendance"]
        employees_collection = db["employees"]
        
        # Build query based on filters
        query = {}
        if date:
            # Filter by specific date (convert date string to datetime range)
            from datetime import datetime, timedelta
            try:
                date_obj = datetime.strptime(date, "%Y-%m-%d")
                date_start = date_obj
                date_end = date_obj + timedelta(days=1)
                query["date"] = {
                    "$gte": date_start,
                    "$lt": date_end
                }
            except ValueError:
                pass
        
        # Get total count
        total = await attendance_collection.count_documents(query)
        
        # Get attendance records
        cursor = attendance_collection.find(query).skip(skip).limit(limit).sort("date", -1)
        attendance_records = await cursor.to_list(length=None)
        
        # Format response with employee details
        formatted_records = []
        for rec in attendance_records:
            # Get employee information
            employee_id = rec.get("employee_id")
            employee_data = {}
            
            if employee_id:
                employee = await employees_collection.find_one(
                    {"_id": employee_id},
                    projection={"full_name": 1, "department": 1, "email": 1}
                )
                if employee:
                    employee_data = {
                        "_id": str(employee.get("_id", "")),
                        "full_name": employee.get("full_name", "Unknown"),
                        "department": employee.get("department", "N/A"),
                        "email": employee.get("email", "")
                    }
                else:
                    employee_data = rec.get("employee", {})
            else:
                employee_data = rec.get("employee", {})
            
            formatted_rec = {
                "_id": str(rec["_id"]),
                "employee_id": str(rec.get("employee_id", "")),
                "employee": employee_data,
                "date": str(rec.get("date", "")),
                "status": rec.get("status", ""),
                "check_in": None,
                "check_out": None,
                "notes": rec.get("notes", "")
            }
            
            # Handle check_in
            if "check_in" in rec and rec["check_in"]:
                try:
                    if hasattr(rec["check_in"], 'isoformat'):
                        formatted_rec["check_in"] = rec["check_in"].isoformat()
                    else:
                        formatted_rec["check_in"] = str(rec["check_in"])
                except:
                    pass
            
            # Handle check_out
            if "check_out" in rec and rec["check_out"]:
                try:
                    if hasattr(rec["check_out"], 'isoformat'):
                        formatted_rec["check_out"] = rec["check_out"].isoformat()
                    else:
                        formatted_rec["check_out"] = str(rec["check_out"])
                except:
                    pass
            
            formatted_records.append(formatted_rec)
        
        return success_response(
            message="Attendance records retrieved successfully",
            data={
                "attendance": formatted_records,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception as e:
        import traceback
        logger.error(f"Failed to get attendance: {str(e)}")
        logger.error(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve attendance: {str(e)}"
        )


# Onboarding Module Endpoints

@router.get("/onboarding/stats", response_model=dict)
async def get_onboarding_stats(
    db = Depends(get_database)
):
    """Get onboarding statistics."""
    try:
        onboarding_collection = db["onboarding"]
        
        # Count different statuses
        pre_joining = await onboarding_collection.count_documents({"stage": "pre_joining"})
        
        # Count joining today
        from datetime import datetime
        today = datetime.utcnow().date()
        joining_today = await onboarding_collection.count_documents({
            "joining_date": {"$gte": datetime.combine(today, datetime.min.time()), "$lt": datetime.combine(today, datetime.max.time())}
        })
        
        # Count on probation
        on_probation = await onboarding_collection.count_documents({"stage": "probation"})
        
        # Count completed
        completed = await onboarding_collection.count_documents({"stage": "completed"})
        
        return success_response(
            message="Onboarding stats retrieved successfully",
            data={
                "preJoining": pre_joining,
                "joiningToday": joining_today,
                "onProbation": on_probation,
                "completedOnboarding": completed
            }
        )
    except Exception as e:
        logger.error(f"Failed to get onboarding stats: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve onboarding stats: {str(e)}"
        )


@router.get("/onboarding/pre-joining", response_model=dict)
async def get_pre_joining_candidates(
    db = Depends(get_database)
):
    """Get pre-joining candidates."""
    try:
        onboarding_collection = db["onboarding"]
        employees_collection = db["employees"]
        
        # Get pre-joining records
        cursor = onboarding_collection.find({"stage": "pre_joining"}).sort("joining_date", 1)
        pre_joining_records = await cursor.to_list(length=None)
        
        # Enrich with employee details
        candidates_list = []
        for record in pre_joining_records:
            employee = await employees_collection.find_one({"_id": record["employee_id"]})
            
            candidates_list.append({
                "_id": str(record["_id"]),
                "employee_id": str(record["employee_id"]),
                "full_name": employee.get("full_name", "Unknown") if employee else "Unknown",
                "email": employee.get("email", "") if employee else "",
                "position": employee.get("position", "") if employee else "",
                "joining_date": record.get("joining_date", "").isoformat() if hasattr(record.get("joining_date"), 'isoformat') else str(record.get("joining_date", "")),
                "status": record.get("status", "documents_pending"),
                "documents_completed": record.get("documents_completed", 0),
                "documents_total": record.get("documents_total", 0)
            })
        
        return success_response(
            message="Pre-joining candidates retrieved successfully",
            data={"candidates": candidates_list}
        )
    except Exception as e:
        logger.error(f"Failed to get pre-joining candidates: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve pre-joining candidates: {str(e)}"
        )


@router.post("/onboarding/pre-joining", response_model=dict)
async def add_pre_joining_candidate(
    employee_id: str,
    joining_date: str,
    db = Depends(get_database)
):
    """Add pre-joining candidate."""
    try:
        from datetime import datetime
        onboarding_collection = db["onboarding"]
        
        onboarding_record = {
            "employee_id": ObjectId(employee_id),
            "stage": "pre_joining",
            "joining_date": datetime.fromisoformat(joining_date.replace('Z', '+00:00')),
            "status": "documents_pending",
            "documents_completed": 0,
            "documents_total": 5,
            "created_at": datetime.utcnow()
        }
        
        result = await onboarding_collection.insert_one(onboarding_record)
        
        # Send notification to employee
        from app.services.notification_service import NotificationService
        users_collection = db["users"]
        user = await users_collection.find_one({"_id": ObjectId(employee_id)})
        
        if user:
            joining_date_formatted = datetime.fromisoformat(joining_date.replace('Z', '+00:00')).strftime('%B %d, %Y')
            await NotificationService.create_notification(db, {
                "user_id": employee_id,
                "type": "announcement",
                "title": "Welcome to the Team! 🎉",
                "message": f"Congratulations! You have been added to the onboarding process. Your joining date is {joining_date_formatted}. Please complete the required documents.",
                "link": "/employee/onboarding",
                "priority": "high"
            })
        
        return success_response(
            message="Pre-joining candidate added successfully",
            data={"_id": str(result.inserted_id)}
        )
    except Exception as e:
        logger.error(f"Failed to add pre-joining candidate: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to add pre-joining candidate: {str(e)}"
        )


@router.get("/onboarding/joining-today", response_model=dict)
async def get_joining_today(
    db = Depends(get_database)
):
    """Get employees joining today."""
    try:
        from datetime import datetime
        onboarding_collection = db["onboarding"]
        employees_collection = db["employees"]
        
        # Get today's date
        today = datetime.utcnow().date()
        
        # Find onboarding records for today
        cursor = onboarding_collection.find({
            "joining_date": {
                "$gte": datetime.combine(today, datetime.min.time()),
                "$lt": datetime.combine(today, datetime.max.time())
            }
        })
        joining_records = await cursor.to_list(length=None)
        
        # Enrich with employee details
        candidates_list = []
        for record in joining_records:
            employee = await employees_collection.find_one({"_id": record["employee_id"]})
            
            candidates_list.append({
                "_id": str(record["_id"]),
                "employee_id": str(record["employee_id"]),
                "full_name": employee.get("full_name", "Unknown") if employee else "Unknown",
                "email": employee.get("email", "") if employee else "",
                "position": employee.get("position", "") if employee else "",
                "department": employee.get("department", "") if employee else "",
                "checked_in": record.get("checked_in", False),
                "check_in_time": record.get("check_in_time", "").isoformat() if record.get("check_in_time") and hasattr(record.get("check_in_time"), 'isoformat') else None,
                "orientation_completed": record.get("orientation_completed", False),
                "setup_completed": record.get("setup_completed", False),
                "tasks_completed": record.get("tasks_completed", 0),
                "tasks_total": record.get("tasks_total", 10)
            })
        
        return success_response(
            message="Joining today candidates retrieved successfully",
            data={"candidates": candidates_list}
        )
    except Exception as e:
        logger.error(f"Failed to get joining today: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve joining today: {str(e)}"
        )


@router.get("/onboarding/probation", response_model=dict)
async def get_probation_employees(
    db = Depends(get_database)
):
    """Get employees on probation."""
    try:
        from datetime import datetime
        onboarding_collection = db["onboarding"]
        employees_collection = db["employees"]
        
        # Find probation records
        cursor = onboarding_collection.find({"stage": "probation"}).sort("probation_end_date", 1)
        probation_records = await cursor.to_list(length=None)
        
        # Enrich with employee details
        employees_list = []
        for record in probation_records:
            employee = await employees_collection.find_one({"_id": record["employee_id"]})
            
            employees_list.append({
                "_id": str(record["_id"]),
                "employee_id": str(record["employee_id"]),
                "full_name": employee.get("full_name", "Unknown") if employee else "Unknown",
                "email": employee.get("email", "") if employee else "",
                "position": employee.get("position", "") if employee else "",
                "department": employee.get("department", "") if employee else "",
                "probation_start_date": record.get("probation_start_date", "").isoformat() if hasattr(record.get("probation_start_date"), 'isoformat') else str(record.get("probation_start_date", "")),
                "probation_end_date": record.get("probation_end_date", "").isoformat() if hasattr(record.get("probation_end_date"), 'isoformat') else str(record.get("probation_end_date", "")),
                "probation_status": record.get("probation_status", "on_track"),
                "performance_rating": record.get("performance_rating", 0.0)
            })
        
        return success_response(
            message="Probation employees retrieved successfully",
            data={"employees": employees_list}
        )
    except Exception as e:
        logger.error(f"Failed to get probation employees: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve probation employees: {str(e)}"
        )


@router.post("/onboarding/move-to-joining", response_model=dict)
async def move_to_joining_day(
    request_data: dict,
    db = Depends(get_database)
):
    """Move employee from pre-joining to joining day stage."""
    try:
        from datetime import datetime
        employee_id = request_data.get("employee_id")
        
        if not employee_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="employee_id is required"
            )
        
        onboarding_collection = db["onboarding"]
        
        # Update the stage to joining_day
        update_data = {
            "stage": "joining_day",
            "checked_in": False,
            "orientation_completed": False,
            "setup_completed": False,
            "tasks_completed": 0,
            "tasks_total": 10,
            "tasks": [
                {"id": "1", "title": "Complete welcome orientation", "description": "Attend the company orientation session", "completed": False},
                {"id": "2", "title": "Setup workstation", "description": "Configure laptop and tools", "completed": False},
                {"id": "3", "title": "Meet the team", "description": "Introduction meeting with team members", "completed": False},
                {"id": "4", "title": "Review company policies", "description": "Read employee handbook", "completed": False},
                {"id": "5", "title": "Setup email and accounts", "description": "Configure work email and system access", "completed": False},
                {"id": "6", "title": "Complete HR paperwork", "description": "Submit all required documents", "completed": False},
                {"id": "7", "title": "Security badge collection", "description": "Collect ID badge from security", "completed": False},
                {"id": "8", "title": "Department tour", "description": "Tour of department and facilities", "completed": False},
                {"id": "9", "title": "Manager 1-on-1", "description": "Initial meeting with direct manager", "completed": False},
                {"id": "10", "title": "Training enrollment", "description": "Enroll in required training programs", "completed": False}
            ],
            "updated_at": datetime.utcnow()
        }
        
        result = await onboarding_collection.update_one(
            {"employee_id": ObjectId(employee_id)},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Onboarding record not found or already in joining day stage"
            )
        
        # Send notification to employee
        from app.services.notification_service import NotificationService
        users_collection = db["users"]
        user = await users_collection.find_one({"_id": ObjectId(employee_id)})
        
        if user:
            await NotificationService.create_notification(db, {
                "user_id": employee_id,
                "type": "announcement",
                "title": "Welcome to Joining Day! 🎉",
                "message": "You have been moved to Joining Day stage. Complete your onboarding tasks to get started.",
                "link": "/employee/onboarding",
                "priority": "high"
            })
        
        return success_response(
            message="Employee moved to joining day stage successfully",
            data={"employee_id": employee_id}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to move to joining day: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to move to joining day: {str(e)}"
        )


@router.post("/onboarding/move-to-probation", response_model=dict)
async def move_to_probation(
    request_data: dict,
    db = Depends(get_database)
):
    """Move employee from joining day to probation stage."""
    try:
        from datetime import datetime, timedelta
        employee_id = request_data.get("employee_id")
        probation_months = request_data.get("probation_months", 3)
        
        if not employee_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="employee_id is required"
            )
        
        onboarding_collection = db["onboarding"]
        
        probation_start = datetime.utcnow()
        probation_end = probation_start + timedelta(days=probation_months * 30)
        
        # Update the stage to probation
        update_data = {
            "stage": "probation",
            "probation_start_date": probation_start,
            "probation_end_date": probation_end,
            "probation_status": "on_track",
            "performance_rating": 0.0,
            "tasks": [
                {"id": "1", "title": "Complete training modules", "description": "Finish all required training courses", "completed": False},
                {"id": "2", "title": "First project completion", "description": "Successfully complete assigned project", "completed": False},
                {"id": "3", "title": "30-day review", "description": "Complete first performance review", "completed": False},
                {"id": "4", "title": "60-day review", "description": "Complete second performance review", "completed": False},
                {"id": "5", "title": "90-day review", "description": "Complete final probation review", "completed": False},
                {"id": "6", "title": "Team collaboration", "description": "Demonstrate effective team collaboration", "completed": False},
                {"id": "7", "title": "Skills assessment", "description": "Complete technical skills assessment", "completed": False},
                {"id": "8", "title": "Goal setting", "description": "Define quarterly goals with manager", "completed": False}
            ],
            "tasks_completed": 0,
            "tasks_total": 8,
            "updated_at": datetime.utcnow()
        }
        
        result = await onboarding_collection.update_one(
            {"employee_id": ObjectId(employee_id)},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Onboarding record not found or already in probation stage"
            )
        
        # Send notification to employee
        from app.services.notification_service import NotificationService
        users_collection = db["users"]
        user = await users_collection.find_one({"_id": ObjectId(employee_id)})
        
        if user:
            await NotificationService.create_notification(db, {
                "user_id": employee_id,
                "type": "announcement",
                "title": "Probation Period Started ⏱️",
                "message": f"You have entered your {probation_months}-month probation period. Your probation ends on {probation_end.strftime('%B %d, %Y')}.",
                "link": "/employee/onboarding",
                "priority": "high"
            })
        
        return success_response(
            message="Employee moved to probation stage successfully",
            data={"employee_id": employee_id, "probation_end_date": probation_end.isoformat()}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to move to probation: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to move to probation: {str(e)}"
        )


@router.put("/onboarding/update/{record_id}", response_model=dict)
async def update_onboarding_record(
    record_id: str,
    update_data: dict,
    db = Depends(get_database)
):
    """Update onboarding record."""
    try:
        from datetime import datetime
        onboarding_collection = db["onboarding"]
        
        # Add updated timestamp
        update_data["updated_at"] = datetime.utcnow()
        
        result = await onboarding_collection.update_one(
            {"_id": ObjectId(record_id)},
            {"$set": update_data}
        )
        
        if result.modified_count == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Onboarding record not found"
            )
        
        return success_response(
            message="Onboarding record updated successfully",
            data={"record_id": record_id}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update onboarding record: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update onboarding record: {str(e)}"
        )


@router.post("/send-announcement", response_model=dict)
async def send_announcement(
    announcement_data: dict,
    db = Depends(get_database)
):
    """
    Send announcement/notification to employees.
    
    Args:
        announcement_data: {
            "title": str,
            "message": str,
            "employee_ids": List[str] (optional, if empty sends to all employees),
            "priority": str (optional, default "normal"),
            "link": str (optional)
        }
    
    Returns:
        dict: Success message with count
    """
    try:
        from app.services.notification_service import NotificationService
        
        title = announcement_data.get("title")
        message = announcement_data.get("message")
        employee_ids = announcement_data.get("employee_ids", [])
        priority = announcement_data.get("priority", "normal")
        link = announcement_data.get("link")
        
        if not title or not message:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="title and message are required"
            )
        
        # If no specific employees, send to all employees
        if not employee_ids:
            users_collection = db["users"]
            cursor = users_collection.find({"role": "employee"})
            employees = await cursor.to_list(length=None)
            employee_ids = [str(emp["_id"]) for emp in employees]
        
        # Send notification to each employee
        count = 0
        for employee_id in employee_ids:
            await NotificationService.create_notification(db, {
                "user_id": employee_id,
                "type": "announcement",
                "title": title,
                "message": message,
                "link": link,
                "priority": priority
            })
            count += 1
        
        return success_response(
            message=f"Announcement sent to {count} employee(s)",
            data={"sent_count": count}
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to send announcement: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send announcement: {str(e)}"
        )


@router.put("/applications/{application_id}/status", response_model=dict)
async def update_application_status(
    application_id: str,
    status_update: dict,
    db = Depends(get_database)
):
    """
    Update candidate application status and send email notification.
    
    Args:
        application_id: Application ID
        status_update: Dict with status, feedback (optional), interview details (optional)
        db: Database instance
        
    Returns:
        dict: Updated application
    """
    try:
        from app.services.email_service import email_service
        from app.models.hr import CandidateStatusUpdate
        
        # Validate status
        new_status = status_update.get("status")
        feedback = status_update.get("feedback")
        
        if not new_status:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="status is required"
            )
        
        # Validate status value
        valid_statuses = ["pending", "reviewing", "shortlisted", "interview", "offered", "rejected", "withdrawn"]
        if new_status not in valid_statuses:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid status. Must be one of: {', '.join(valid_statuses)}"
            )
        
        # Update application status
        service = HRService(db)
        status_data = CandidateStatusUpdate(
            status=new_status,
            feedback=feedback
        )
        updated_application = await service.update_candidate_status(application_id, status_data)
        
        # Get candidate and job details for email
        users_collection = db["users"]
        jobs_collection = db["job_postings"]
        
        candidate = await users_collection.find_one({"_id": updated_application["candidate_id"]})
        job = await jobs_collection.find_one({"_id": updated_application["job_id"]})
        
        if candidate and job:
            # Send email notification
            await email_service.send_application_status_email(
                candidate_email=candidate["email"],
                candidate_name=candidate.get("full_name", "Candidate"),
                job_title=job["title"],
                status=new_status,
                feedback=feedback
            )
            
            # If interview, send additional interview details if provided
            if new_status == "interview" and status_update.get("interview_details"):
                details = status_update["interview_details"]
                await email_service.send_interview_schedule_email(
                    candidate_email=candidate["email"],
                    candidate_name=candidate.get("full_name", "Candidate"),
                    job_title=job["title"],
                    interview_date=details.get("date", "TBD"),
                    interview_time=details.get("time", "TBD"),
                    interview_location=details.get("location", "TBD"),
                    interviewer_name=details.get("interviewer")
                )
        
        return success_response(
            message=f"Application status updated to {new_status}",
            data={
                "_id": str(updated_application["_id"]),
                "status": updated_application["status"],
                "feedback": updated_application.get("feedback"),
                "reviewed_at": updated_application.get("reviewed_at").isoformat() if updated_application.get("reviewed_at") else None
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to update application status: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update application status: {str(e)}"
        )


# ============= EMPLOYEE ACTIVITY INTEGRATION =============

@router.get("/employee-activities")
async def get_employee_activities(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get all employee activities (leave requests, document uploads, onboarding updates, resignations, etc.)
    
    Args:
        skip: Number of records to skip
        limit: Maximum records to return
        db: Database instance
        
    Returns:
        dict: List of employee activities
    """
    try:
        activities_collection = db["employee_activities"]
        
        # Aggregate activities from multiple sources
        activities = []
        
        # Get leave requests
        leave_collection = db["leave_requests"]
        employees_collection = db["employees"]
        
        leave_requests = await leave_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "start_date": 1, "end_date": 1, "status": 1, "submitted_at": 1}
        ).sort("submitted_at", -1).limit(20).to_list(20)
        
        for leave in leave_requests:
            # Get employee name
            employee = await employees_collection.find_one(
                {"_id": leave.get("employee_id")},
                projection={"full_name": 1}
            )
            employee_name = employee.get("full_name", "Unknown") if employee else "Unknown"
            
            activities.append({
                "_id": str(leave.get("_id")),
                "activity_type": "leave_request",
                "employee_id": str(leave.get("employee_id")),
                "employee_name": employee_name,
                "description": f"Leave request from {leave.get('start_date', '')} to {leave.get('end_date', '')}",
                "status": leave.get("status", "pending"),
                "timestamp": leave.get("submitted_at") or leave.get("start_date")
            })
        
        # Get resignation requests
        resignation_collection = db["resignations"]
        resignations = await resignation_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "resignation_date": 1, "status": 1, "notice_period": 1}
        ).sort("resignation_date", -1).limit(20).to_list(20)
        
        for resignation in resignations:
            # Get employee name
            employee = await employees_collection.find_one(
                {"_id": resignation.get("employee_id")},
                projection={"full_name": 1}
            )
            employee_name = employee.get("full_name", "Unknown") if employee else "Unknown"
            
            activities.append({
                "_id": str(resignation.get("_id")),
                "activity_type": "resignation",
                "employee_id": str(resignation.get("employee_id")),
                "employee_name": employee_name,
                "description": f"Resignation submitted on {resignation.get('resignation_date', '')} (Notice: {resignation.get('notice_period', 'N/A')} days)",
                "status": resignation.get("status", "pending"),
                "timestamp": resignation.get("resignation_date")
            })
        
        # Get recent document uploads
        documents_collection = db["documents"]
        documents = await documents_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "uploaded_at": 1, "document_type": 1, "document_name": 1}
        ).sort("uploaded_at", -1).limit(20).to_list(20)
        
        for doc in documents:
            # Get employee name
            employee = await employees_collection.find_one(
                {"_id": doc.get("employee_id")},
                projection={"full_name": 1}
            )
            employee_name = employee.get("full_name", "Unknown") if employee else "Unknown"
            
            activities.append({
                "_id": str(doc.get("_id")),
                "activity_type": "document_upload",
                "employee_id": str(doc.get("employee_id")),
                "employee_name": employee_name,
                "description": f"Uploaded {doc.get('document_type', 'document')}: {doc.get('document_name', '')}",
                "status": "completed",
                "timestamp": doc.get("uploaded_at")
            })
        
        # Get recent onboarding updates
        onboarding_collection = db["onboarding"]
        onboarding_records = await onboarding_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "task_name": 1, "status": 1, "updated_at": 1}
        ).sort("updated_at", -1).limit(20).to_list(20)
        
        for onboarding in onboarding_records:
            # Get employee name
            employee = await employees_collection.find_one(
                {"_id": onboarding.get("employee_id")},
                projection={"full_name": 1}
            )
            employee_name = employee.get("full_name", "Unknown") if employee else "Unknown"
            
            activities.append({
                "_id": str(onboarding.get("_id")),
                "activity_type": "onboarding_update",
                "employee_id": str(onboarding.get("employee_id")),
                "employee_name": employee_name,
                "description": f"Completed task: {onboarding.get('task_name', 'N/A')}",
                "status": onboarding.get("status", "pending"),
                "timestamp": onboarding.get("updated_at")
            })
        
        # Sort by timestamp descending (handle both datetime and string timestamps)
        from datetime import datetime
        def get_sort_key(activity):
            ts = activity.get("timestamp")
            if ts is None:
                return datetime.min
            if isinstance(ts, str):
                try:
                    return datetime.fromisoformat(ts.replace('Z', '+00:00'))
                except:
                    return datetime.min
            return ts
        
        activities.sort(key=get_sort_key, reverse=True)
        
        # Apply pagination
        total = len(activities)
        paginated = activities[skip:skip+limit]
        
        return success_response(
            message="Employee activities fetched successfully",
            data={
                "activities": paginated,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception as e:
        logger.error(f"Failed to fetch employee activities: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch employee activities: {str(e)}"
        )


@router.get("/employee-activities/leaves/pending")
async def get_pending_leave_requests(
    db = Depends(get_database)
):
    """
    Get pending employee leave requests
    
    Args:
        db: Database instance
        
    Returns:
        dict: Pending leave requests
    """
    try:
        leave_collection = db["leave_requests"]
        leave_requests = await leave_collection.find(
            {"status": "pending"},
            projection={"_id": 1, "employee_id": 1, "employee_name": 1, "start_date": 1, "end_date": 1, "reason": 1, "created_at": 1}
        ).sort("created_at", -1).to_list(100)
        
        return success_response(
            message="Pending leave requests fetched",
            data={
                "leave_requests": [
                    {
                        "_id": str(lr.get("_id")),
                        "employee_id": str(lr.get("employee_id")),
                        "employee_name": lr.get("employee_name", ""),
                        "start_date": lr.get("start_date"),
                        "end_date": lr.get("end_date"),
                        "reason": lr.get("reason", ""),
                        "created_at": lr.get("created_at")
                    }
                    for lr in leave_requests
                ]
            }
        )
    except Exception as e:
        logger.error(f"Failed to fetch pending leave requests: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch pending leave requests: {str(e)}"
        )


@router.get("/employee-activities/documents")
async def get_recent_employee_documents(
    limit: int = Query(10, ge=1, le=50),
    db = Depends(get_database)
):
    """
    Get recent employee document uploads
    
    Args:
        limit: Number of recent records to return
        db: Database instance
        
    Returns:
        dict: Recent document uploads
    """
    try:
        documents_collection = db["documents"]
        documents = await documents_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "employee_name": 1, "document_type": 1, "document_name": 1, "uploaded_at": 1, "file_size": 1}
        ).sort("uploaded_at", -1).limit(limit).to_list(limit)
        
        return success_response(
            message="Recent employee documents fetched",
            data={
                "documents": [
                    {
                        "_id": str(doc.get("_id")),
                        "employee_id": str(doc.get("employee_id")),
                        "employee_name": doc.get("employee_name", ""),
                        "document_type": doc.get("document_type", ""),
                        "document_name": doc.get("document_name", ""),
                        "file_size": doc.get("file_size"),
                        "uploaded_at": doc.get("uploaded_at")
                    }
                    for doc in documents
                ]
            }
        )
    except Exception as e:
        logger.error(f"Failed to fetch employee documents: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch employee documents: {str(e)}"
        )


@router.get("/employee-activities/onboarding")
async def get_recent_onboarding_updates(
    limit: int = Query(10, ge=1, le=50),
    db = Depends(get_database)
):
    """
    Get recent employee onboarding updates
    
    Args:
        limit: Number of recent records to return
        db: Database instance
        
    Returns:
        dict: Recent onboarding updates
    """
    try:
        onboarding_collection = db["onboarding"]
        updates = await onboarding_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "employee_name": 1, "task_name": 1, "status": 1, "updated_at": 1}
        ).sort("updated_at", -1).limit(limit).to_list(limit)
        
        return success_response(
            message="Recent onboarding updates fetched",
            data={
                "updates": [
                    {
                        "_id": str(upd.get("_id")),
                        "employee_id": str(upd.get("employee_id")),
                        "employee_name": upd.get("employee_name", ""),
                        "task_name": upd.get("task_name", ""),
                        "status": upd.get("status", ""),
                        "updated_at": upd.get("updated_at")
                    }
                    for upd in updates
                ]
            }
        )
    except Exception as e:
        logger.error(f"Failed to fetch onboarding updates: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch onboarding updates: {str(e)}"
        )


@router.get("/employee-activities/resignations")
async def get_employee_resignations(
    db = Depends(get_database)
):
    """
    Get employee resignation requests
    
    Args:
        db: Database instance
        
    Returns:
        dict: Resignation requests
    """
    try:
        resignation_collection = db["resignations"]
        resignations = await resignation_collection.find(
            {},
            projection={"_id": 1, "employee_id": 1, "employee_name": 1, "resignation_date": 1, "notice_period": 1, "status": 1, "reason": 1}
        ).sort("resignation_date", -1).to_list(100)
        
        return success_response(
            message="Employee resignations fetched",
            data={
                "resignations": [
                    {
                        "_id": str(res.get("_id")),
                        "employee_id": str(res.get("employee_id")),
                        "employee_name": res.get("employee_name", ""),
                        "resignation_date": res.get("resignation_date"),
                        "notice_period": res.get("notice_period"),
                        "status": res.get("status", ""),
                        "reason": res.get("reason", "")
                    }
                    for res in resignations
                ]
            }
        )
    except Exception as e:
        logger.error(f"Failed to fetch resignations: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch resignations: {str(e)}"
        )
