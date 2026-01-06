"""
hr.py - HR Management Routes

Employee management, job posting, and candidate management endpoints.
"""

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
            description=job["description"],
            requirements=job["requirements"],
            salary_range=job.get("salary_range"),
            posted_date=job["posted_date"],
            status=job["status"]
        )
        
        return success_response(
            message="Job posting created successfully",
            data=response.model_dump(by_alias=True)
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create job posting"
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
            description=job["description"],
            requirements=job["requirements"],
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
                description=job["description"],
                requirements=job["requirements"],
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

