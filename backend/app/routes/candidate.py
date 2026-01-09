"""
candidate.py - Candidate Portal Routes

API endpoints for candidate operations:
- Job application management
- Application status tracking
- Profile management
"""

import logging
from fastapi import APIRouter, Depends, HTTPException, status, Query
from app.database import get_database
from app.core.dependencies import get_current_candidate
from app.models.candidate import (
    JobApplicationRequest,
    JobApplicationResponse,
    ApplicationStatusResponse,
    CandidateProfileRequest,
    CandidateProfileResponse
)
from app.services.candidate_service import CandidateService
from app.utils.response import success_response
from bson import ObjectId

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/candidate", tags=["Candidate Management"])


@router.get("/jobs", response_model=dict)
async def get_jobs(
    db = Depends(get_database)
):
    """
    Get all available job openings.
    
    Returns:
        dict: List of job openings
    """
    try:
        job_postings_collection = db["job_postings"]
        
        # Get all active job postings
        cursor = job_postings_collection.find({"status": "active"})
        jobs_list = await cursor.to_list(length=None)
        
        # Format the jobs
        formatted_jobs = []
        for job in jobs_list:
            formatted_jobs.append({
                "_id": str(job["_id"]),
                "title": job.get("title", ""),
                "department": job.get("department", ""),
                "location": job.get("location", ""),
                "description": job.get("description", ""),
                "requirements": job.get("requirements", []),
                "posted_date": job.get("posted_date", "").isoformat() if hasattr(job.get("posted_date"), 'isoformat') else str(job.get("posted_date", ""))
            })
        
        return success_response(
            message="Jobs retrieved successfully",
            data={"jobs": formatted_jobs, "total": len(formatted_jobs)}
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve jobs: {str(e)}"
        )


@router.post("/apply", response_model=dict)
async def apply_for_job(
    application: JobApplicationRequest,
    db = Depends(get_database)
):
    """
    Submit a job application.
    
    Returns:
        dict: Created job application
    """
    try:
        from datetime import datetime
        job_applications_collection = db["job_applications"]
        
        # Validate IDs
        if not ObjectId.is_valid(application.candidate_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid candidate ID"
            )
        if not ObjectId.is_valid(application.job_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid job ID"
            )
        
        # Create application document
        app_doc = {
            "candidate_id": ObjectId(application.candidate_id),
            "job_id": ObjectId(application.job_id),
            "resume_url": application.resume_url,
            "cover_letter": application.cover_letter,
            "status": "pending",
            "applied_at": datetime.utcnow(),
            "reviewed_at": None,
            "feedback": None
        }
        
        # Insert into database
        result = await job_applications_collection.insert_one(app_doc)
        
        # Return the created application
        return success_response(
            message="Application submitted successfully",
            data={
                "_id": str(result.inserted_id),
                "candidate_id": application.candidate_id,
                "job_id": application.job_id,
                "resume_url": application.resume_url,
                "cover_letter": application.cover_letter,
                "status": app_doc["status"],
                "applied_at": app_doc["applied_at"].isoformat()
            }
        )
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        logger.error(f"Failed to submit application: {str(e)}")
        logger.error(f"Traceback: {traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to submit application: {str(e)}"
        )


@router.get("/applications", response_model=dict)
async def get_applications(
    candidate_id: str = Query(None, description="Candidate ID (optional - returns all if not provided)"),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db = Depends(get_database)
):
    """
    Get all applications submitted by candidate.
    
    Returns:
        dict: List of applications with pagination metadata
    """
    try:
        job_applications_collection = db["job_applications"]
        job_postings_collection = db["job_postings"]
        
        # Build query
        query = {}
        if candidate_id:
            query["candidate_id"] = ObjectId(candidate_id)
        
        # Get total count
        total = await job_applications_collection.count_documents(query)
        
        # Get applications
        cursor = job_applications_collection.find(query).skip(skip).limit(limit).sort("applied_at", -1)
        applications = await cursor.to_list(length=None)
        
        # Enrich with job details
        app_list = []
        for app in applications:
            job = await job_postings_collection.find_one({"_id": app["job_id"]})
            app_list.append({
                "_id": str(app["_id"]),
                "candidate_id": str(app["candidate_id"]),
                "job_id": str(app["job_id"]),
                "job_title": job.get("title", "Job Position") if job else "Job Position",
                "resume_url": app.get("resume_url", ""),
                "cover_letter": app.get("cover_letter", ""),
                "status": app.get("status", "pending"),
                "applied_at": app.get("applied_at", "").isoformat() if hasattr(app.get("applied_at"), 'isoformat') else str(app.get("applied_at", "")),
                "reviewed_at": app.get("reviewed_at", "").isoformat() if app.get("reviewed_at") and hasattr(app.get("reviewed_at"), 'isoformat') else None,
                "feedback": app.get("feedback")
            })
        
        return success_response(
            message="Applications retrieved successfully",
            data={
                "applications": app_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve applications: {str(e)}"
        )


@router.get("/applications/{application_id}", response_model=dict)
async def get_application_status(
    application_id: str,
    db = Depends(get_database)
):
    """
    Get detailed status of specific application.
    
    Returns:
        dict: Application details with status and feedback
    """
    try:
        if not ObjectId.is_valid(application_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid application ID"
            )
        
        service = CandidateService(db)
        # Just get by application_id directly since it's unique
        application = await service.get_application_by_id(application_id)
        
        response = ApplicationStatusResponse(
            _id=str(application["_id"]),
            candidate_id=str(application["candidate_id"]),
            job_id=str(application["job_id"]),
            status=application["status"],
            applied_at=application.get("applied_at"),
            reviewed_at=application.get("reviewed_at"),
            feedback=application.get("feedback"),
            score=application.get("score")
        )
        
        return success_response(
            message="Application status retrieved successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve application status"
        )


@router.get("/profile", response_model=dict)
async def get_profile(
    candidate_id: str = Query(..., description="Candidate ID"),
    db = Depends(get_database)
):
    """
    Get candidate's profile.
    
    Returns:
        dict: Candidate profile data
    """
    try:
        service = CandidateService(db)
        profile = await service.get_profile(candidate_id)
        
        response = CandidateProfileResponse(
            _id=str(profile["_id"]),
            email=profile["email"],
            full_name=profile["full_name"],
            phone=profile.get("phone"),
            location=profile.get("location"),
            skills=profile.get("skills", []),
            resume_url=profile.get("resume_url"),
            experience_years=profile.get("experience_years"),
            applied_at=profile.get("applied_at")
        )
        
        return success_response(
            message="Profile retrieved successfully",
            data=response.model_dump(by_alias=True)
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve profile"
        )


@router.put("/profile", response_model=dict)
async def update_profile(
    profile_data: CandidateProfileRequest,
    candidate_id: str = Query(..., description="Candidate ID"),
    db = Depends(get_database)
):
    """
    Update candidate's profile.
    
    Returns:
        dict: Updated profile data
    """
    try:
        service = CandidateService(db)
        updated_profile = await service.update_profile(
            candidate_id,
            profile_data
        )
        
        response = CandidateProfileResponse(
            _id=str(updated_profile["_id"]),
            email=updated_profile["email"],
            full_name=updated_profile["full_name"],
            phone=updated_profile.get("phone"),
            location=updated_profile.get("location"),
            skills=updated_profile.get("skills", []),
            resume_url=updated_profile.get("resume_url"),
            experience_years=updated_profile.get("experience_years"),
            applied_at=updated_profile.get("applied_at")
        )
        
        return success_response(
            message="Profile updated successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update profile"
        )
