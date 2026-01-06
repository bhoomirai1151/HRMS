"""
candidate.py - Candidate Portal Routes

API endpoints for candidate operations:
- Job application management
- Application status tracking
- Profile management
"""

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

router = APIRouter(prefix="/api/candidate", tags=["Candidate Management"])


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
        service = CandidateService(db)
        job_application = await service.apply_for_job(
            application.candidate_id,  # Now requires candidate_id in request body
            application
        )
        
        response = JobApplicationResponse(
            _id=str(job_application["_id"]),
            candidate_id=str(job_application["candidate_id"]),
            job_id=str(job_application["job_id"]),
            resume_url=job_application["resume_url"],
            cover_letter=job_application["cover_letter"],
            status=job_application["status"],
            applied_at=job_application.get("applied_at"),
            reviewed_at=job_application.get("reviewed_at"),
            feedback=job_application.get("feedback")
        )
        
        return success_response(
            message="Application submitted successfully",
            data=response.model_dump(by_alias=True)
        )
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to submit application"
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
        service = CandidateService(db)
        applications, total = await service.get_my_applications(
            candidate_id,
            skip,
            limit
        )
        
        app_list = [
            JobApplicationResponse(
                _id=str(app["_id"]),
                candidate_id=str(app["candidate_id"]),
                job_id=str(app["job_id"]),
                resume_url=app["resume_url"],
                cover_letter=app["cover_letter"],
                status=app["status"],
                applied_at=app.get("applied_at"),
                reviewed_at=app.get("reviewed_at"),
                feedback=app.get("feedback")
            ).model_dump(by_alias=True)
            for app in applications
        ]
        
        return success_response(
            message="Applications retrieved successfully",
            data={
                "applications": app_list,
                "total": total,
                "skip": skip,
                "limit": limit
            }
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve applications"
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
