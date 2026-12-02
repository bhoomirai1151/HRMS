"""
candidate.py - Candidate Portal Routes

API endpoints for candidate operations:
- Job application management
- Application status tracking
- Profile management
"""

import logging
from datetime import datetime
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


@router.get("/debug/applications", response_model=dict)
async def debug_applications(
    candidate_id: str = Query(None),
    db = Depends(get_database)
):
    """Debug applications endpoint"""
    try:
        job_applications_collection = db["job_applications"]
        
        # Test different approaches
        result = {}
        
        # Get all applications
        all_apps = await job_applications_collection.find({}).to_list(None)
        result["total_applications"] = len(all_apps)
        result["sample_applications"] = []
        
        for app in all_apps[:3]:  # First 3 applications
            result["sample_applications"].append({
                "_id": str(app["_id"]),
                "candidate_id": str(app["candidate_id"]),
                "candidate_id_type": type(app["candidate_id"]).__name__,
                "status": app.get("status")
            })
        
        if candidate_id:
            # Try different query approaches
            result["candidate_id_provided"] = candidate_id
            result["is_valid_objectid"] = ObjectId.is_valid(candidate_id)
            
            if ObjectId.is_valid(candidate_id):
                oid = ObjectId(candidate_id)
                result["objectid_str"] = str(oid)
                
                # Try exact match
                count = await job_applications_collection.count_documents({"candidate_id": oid})
                result["exact_match_count"] = count
                
                # Try string match
                count_str = await job_applications_collection.count_documents({"candidate_id": candidate_id})
                result["string_match_count"] = count_str
        
        return success_response("Debug info", result)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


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
            if not ObjectId.is_valid(candidate_id):
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid candidate ID format"
                )
            query["candidate_id"] = ObjectId(candidate_id)
            logger.info(f"Searching for applications with candidate_id: {candidate_id}")
        
        logger.info(f"Query: {query}")
        
        # Get total count
        total = await job_applications_collection.count_documents(query)
        logger.info(f"Found {total} applications")
        
        # Get applications
        cursor = job_applications_collection.find(query).skip(skip).limit(limit).sort("applied_at", -1)
        applications = await cursor.to_list(length=None)
        logger.info(f"Retrieved {len(applications)} applications")
        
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
        
        # Convert ObjectId to string if present
        profile_data = {
            "_id": str(profile.get("_id", "")),
            "email": profile.get("email", ""),
            "full_name": profile.get("full_name", ""),
            "phone": profile.get("phone"),
            "location": profile.get("location"),
            "skills": profile.get("skills", []),
            "resume_url": profile.get("resume_url"),
            "experience_years": profile.get("experience_years"),
            "applied_at": profile.get("applied_at"),
            "candidate_id": profile.get("candidate_id", candidate_id)
        }
        
        return success_response(
            message="Profile retrieved successfully",
            data=profile_data
        )
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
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

# ==================== OFFER ACCEPTANCE ====================

@router.post("/offer/accept", response_model=dict)
async def accept_offer(
    candidate_id: str = Query(...),
    job_id: str = Query(...),
    joining_date: str = Query(...),
    acceptance_notes: str = Query(None),
    db = Depends(get_database)
):
    """Candidate accepts a job offer."""
    try:
        from datetime import datetime
        offer_collection = db["offer_acceptances"]
        
        offer_data = {
            "candidate_id": candidate_id,
            "job_id": job_id,
            "status": "accepted",
            "joining_date": joining_date,
            "acceptance_notes": acceptance_notes,
            "accepted_at": datetime.utcnow()
        }
        
        existing = await offer_collection.find_one({
            "candidate_id": candidate_id,
            "job_id": job_id
        })
        
        if existing:
            await offer_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": offer_data}
            )
            result = await offer_collection.find_one({"_id": existing["_id"]})
        else:
            result = await offer_collection.insert_one(offer_data)
            result = await offer_collection.find_one({"_id": result.inserted_id})
        
        return success_response(
            message="Offer accepted successfully",
            data=result
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/offer/my-offer", response_model=dict)
async def get_my_offer(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get candidate's offer acceptance status."""
    try:
        offer_collection = db["offer_acceptances"]
        offer = await offer_collection.find_one({"candidate_id": candidate_id})
        
        if not offer:
            return success_response(
                message="No offer found",
                data=None
            )
        
        return success_response(
            message="Offer retrieved successfully",
            data=offer
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== ONBOARDING DOCUMENTS ====================

@router.post("/onboarding/document/upload", response_model=dict)
async def upload_document(
    candidate_id: str = Query(...),
    document_type: str = Query(...),
    document_url: str = Query(...),
    document_name: str = Query(None),
    db = Depends(get_database)
):
    """Upload onboarding document."""
    try:
        from datetime import datetime
        document_collection = db["onboarding_documents"]
        
        doc_data = {
            "candidate_id": candidate_id,
            "document_type": document_type,
            "document_url": document_url,
            "document_name": document_name or document_type,
            "uploaded_at": datetime.utcnow(),
            "verified": False
        }
        
        existing = await document_collection.find_one({
            "candidate_id": candidate_id,
            "document_type": document_type
        })
        
        if existing:
            await document_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": doc_data}
            )
            result = await document_collection.find_one({"_id": existing["_id"]})
        else:
            result = await document_collection.insert_one(doc_data)
            result = await document_collection.find_one({"_id": result.inserted_id})
        
        return success_response(
            message="Document uploaded successfully",
            data=result
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/onboarding/documents", response_model=dict)
async def get_onboarding_documents(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get candidate's onboarding documents."""
    try:
        document_collection = db["onboarding_documents"]
        documents = await document_collection.find({"candidate_id": candidate_id}).to_list(None)
        
        return success_response(
            message="Documents retrieved successfully",
            data=documents or []
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== POLICY ACKNOWLEDGMENT ====================

@router.post("/onboarding/policy/acknowledge", response_model=dict)
async def acknowledge_policy(
    candidate_id: str = Query(...),
    policy_type: str = Query(...),
    acknowledged: bool = Query(...),
    db = Depends(get_database)
):
    """Acknowledge policy."""
    try:
        from datetime import datetime
        policy_collection = db["onboarding_policies"]
        
        policy_data = {
            "candidate_id": candidate_id,
            "policy_type": policy_type,
            "acknowledged": acknowledged,
            "acknowledged_at": datetime.utcnow() if acknowledged else None
        }
        
        existing = await policy_collection.find_one({
            "candidate_id": candidate_id,
            "policy_type": policy_type
        })
        
        if existing:
            await policy_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": policy_data}
            )
            result = await policy_collection.find_one({"_id": existing["_id"]})
        else:
            result = await policy_collection.insert_one(policy_data)
            result = await policy_collection.find_one({"_id": result.inserted_id})
        
        return success_response(
            message="Policy acknowledged successfully",
            data=result
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/onboarding/policies", response_model=dict)
async def get_policies(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get candidate's policy acknowledgments."""
    try:
        policy_collection = db["onboarding_policies"]
        policies = await policy_collection.find({"candidate_id": candidate_id}).to_list(None)
        
        return success_response(
            message="Policies retrieved successfully",
            data=policies or []
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== BANK DETAILS ====================

@router.post("/onboarding/bank-details", response_model=dict)
async def submit_bank_details(
    candidate_id: str = Query(...),
    account_holder_name: str = Query(...),
    account_number: str = Query(...),
    ifsc_code: str = Query(...),
    bank_name: str = Query(...),
    branch_name: str = Query(None),
    db = Depends(get_database)
):
    """Submit bank details."""
    try:
        from datetime import datetime
        bank_collection = db["onboarding_bank_details"]
        
        bank_data = {
            "candidate_id": candidate_id,
            "account_holder_name": account_holder_name,
            "account_number": account_number,
            "ifsc_code": ifsc_code,
            "bank_name": bank_name,
            "branch_name": branch_name,
            "verified": False,
            "submitted_at": datetime.utcnow()
        }
        
        existing = await bank_collection.find_one({"candidate_id": candidate_id})
        
        if existing:
            await bank_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": bank_data}
            )
            result = await bank_collection.find_one({"_id": existing["_id"]})
        else:
            result = await bank_collection.insert_one(bank_data)
            result = await bank_collection.find_one({"_id": result.inserted_id})
        
        return success_response(
            message="Bank details submitted successfully",
            data=result
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/onboarding/bank-details", response_model=dict)
async def get_bank_details(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get candidate's bank details."""
    try:
        bank_collection = db["onboarding_bank_details"]
        bank_details = await bank_collection.find_one({"candidate_id": candidate_id})
        
        return success_response(
            message="Bank details retrieved successfully",
            data=bank_details
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== JOINING INSTRUCTIONS ====================

@router.post("/joining/acknowledge", response_model=dict)
async def acknowledge_joining_instructions(
    candidate_id: str = Query(...),
    instructions: str = Query(...),
    reporting_date: str = Query(...),
    reporting_location: str = Query(...),
    reporting_time: str = Query(None),
    first_day_agenda: str = Query(None),
    db = Depends(get_database)
):
    """Acknowledge joining instructions."""
    try:
        from datetime import datetime
        joining_collection = db["joining_instructions"]
        
        joining_data = {
            "candidate_id": candidate_id,
            "instructions": instructions,
            "reporting_date": reporting_date,
            "reporting_time": reporting_time,
            "reporting_location": reporting_location,
            "first_day_agenda": first_day_agenda,
            "acknowledged": True,
            "acknowledged_at": datetime.utcnow()
        }
        
        existing = await joining_collection.find_one({"candidate_id": candidate_id})
        
        if existing:
            await joining_collection.update_one(
                {"_id": existing["_id"]},
                {"$set": joining_data}
            )
            result = await joining_collection.find_one({"_id": existing["_id"]})
        else:
            result = await joining_collection.insert_one(joining_data)
            result = await joining_collection.find_one({"_id": result.inserted_id})
        
        return success_response(
            message="Joining instructions acknowledged successfully",
            data=result
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/joining/instructions", response_model=dict)
async def get_joining_instructions(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get joining instructions."""
    try:
        joining_collection = db["joining_instructions"]
        joining = await joining_collection.find_one({"candidate_id": candidate_id})
        
        return success_response(
            message="Joining instructions retrieved successfully",
            data=joining
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== ONBOARDING SUMMARY ====================

@router.get("/onboarding/summary", response_model=dict)
async def get_onboarding_summary(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get complete onboarding summary."""
    try:
        doc_collection = db["onboarding_documents"]
        policy_collection = db["onboarding_policies"]
        bank_collection = db["onboarding_bank_details"]
        offer_collection = db["offer_acceptances"]
        joining_collection = db["joining_instructions"]
        
        documents = await doc_collection.find({"candidate_id": candidate_id}).to_list(None)
        policies = await policy_collection.find({"candidate_id": candidate_id}).to_list(None)
        bank_details = await bank_collection.find_one({"candidate_id": candidate_id})
        offer = await offer_collection.find_one({"candidate_id": candidate_id})
        joining = await joining_collection.find_one({"candidate_id": candidate_id})
        
        # Convert ObjectId to string for JSON serialization
        def convert_objectid(obj):
            if isinstance(obj, list):
                return [convert_objectid(item) for item in obj]
            elif isinstance(obj, dict):
                return {k: str(v) if str(type(v)).find('ObjectId') > -1 else (convert_objectid(v) if isinstance(v, (list, dict)) else v) for k, v in obj.items()}
            elif str(type(obj)).find('ObjectId') > -1:
                return str(obj)
            return obj
        
        documents = convert_objectid(documents)
        policies = convert_objectid(policies)
        bank_details = convert_objectid(bank_details)
        offer = convert_objectid(offer)
        joining = convert_objectid(joining)
        
        # Calculate onboarding status
        docs_complete = len(documents) >= 3 if documents else False
        policies_complete = all(p.get("acknowledged") for p in (policies or []))
        bank_complete = bank_details is not None
        offer_complete = offer and offer.get("status") == "accepted"
        
        if docs_complete and policies_complete and bank_complete and offer_complete:
            status = "completed"
        elif docs_complete or policies_complete or bank_complete or offer_complete:
            status = "in_progress"
        else:
            status = "not_started"
        
        summary = {
            "candidate_id": candidate_id,
            "documents": documents or [],
            "policies": policies or [],
            "bank_details": bank_details,
            "offer_acceptance": offer,
            "joining_instructions": joining,
            "onboarding_status": status
        }
        
        return success_response(
            message="Onboarding summary retrieved successfully",
            data=summary
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==================== HR ONBOARDING MANAGEMENT ====================

@router.get("/hr/candidates/onboarding-status", response_model=dict)
async def get_all_candidates_onboarding_status(
    db = Depends(get_database)
):
    """Get onboarding status for all candidates."""
    try:
        candidates_collection = db["candidates"]
        doc_collection = db["onboarding_documents"]
        policy_collection = db["onboarding_policies"]
        bank_collection = db["onboarding_bank_details"]
        offer_collection = db["offer_acceptances"]
        
        # Get all candidates
        candidates = await candidates_collection.find().to_list(None)
        
        onboarding_status_list = []
        for candidate in candidates:
            candidate_id = str(candidate.get("_id"))
            
            # Get candidate onboarding data
            documents = await doc_collection.find({"candidate_id": candidate_id}).to_list(None)
            policies = await policy_collection.find({"candidate_id": candidate_id}).to_list(None)
            bank_details = await bank_collection.find_one({"candidate_id": candidate_id})
            offer = await offer_collection.find_one({"candidate_id": candidate_id})
            
            # Calculate progress
            docs_complete = len(documents) >= 3 if documents else False
            policies_complete = all(p.get("acknowledged") for p in (policies or []))
            bank_complete = bank_details is not None
            offer_complete = offer and offer.get("status") == "accepted"
            
            completed_items = sum([docs_complete, policies_complete, bank_complete, offer_complete])
            progress = (completed_items / 4) * 100
            
            if completed_items == 4:
                status = "completed"
            elif completed_items > 0:
                status = "in_progress"
            else:
                status = "not_started"
            
            onboarding_status_list.append({
                "candidate_id": candidate_id,
                "full_name": candidate.get("full_name"),
                "email": candidate.get("email"),
                "status": status,
                "progress": progress,
                "documents_verified": sum(1 for d in (documents or []) if d.get("verified")),
                "total_documents": len(documents or []),
                "policies_acknowledged": sum(1 for p in (policies or []) if p.get("acknowledged")),
                "total_policies": len(policies or []),
                "bank_verified": bank_details.get("verified") if bank_details else False,
                "offer_accepted": offer_complete if offer else False
            })
        
        return success_response(
            message="All candidates onboarding status retrieved",
            data=onboarding_status_list
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/hr/candidates/verify-document", response_model=dict)
async def verify_candidate_document(
    doc_id: str = Query(...),
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Mark a candidate document as verified."""
    try:
        doc_collection = db["onboarding_documents"]
        
        await doc_collection.update_one(
            {"_id": ObjectId(doc_id), "candidate_id": candidate_id},
            {"$set": {"verified": True, "verified_at": datetime.utcnow()}}
        )
        
        return success_response(
            message="Document verified successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/hr/candidates/verify-bank-details", response_model=dict)
async def verify_candidate_bank_details(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Mark candidate bank details as verified."""
    try:
        bank_collection = db["onboarding_bank_details"]
        
        await bank_collection.update_one(
            {"candidate_id": candidate_id},
            {"$set": {"verified": True, "verified_at": datetime.utcnow()}}
        )
        
        return success_response(
            message="Bank details verified successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/hr/candidates/send-joining-instructions", response_model=dict)
async def send_joining_instructions(
    candidate_id: str = Query(...),
    reporting_date: str = Query(...),
    reporting_time: str = Query(...),
    location: str = Query(...),
    first_day_agenda: str = Query(...),
    db = Depends(get_database)
):
    """HR sends joining instructions to candidate."""
    try:
        joining_collection = db["joining_instructions"]
        
        joining_data = {
            "candidate_id": candidate_id,
            "reporting_date": reporting_date,
            "reporting_time": reporting_time,
            "location": location,
            "first_day_agenda": first_day_agenda,
            "sent_at": datetime.utcnow(),
            "acknowledged": False
        }
        
        await joining_collection.update_one(
            {"candidate_id": candidate_id},
            {"$set": joining_data},
            upsert=True
        )
        
        return success_response(
            message="Joining instructions sent successfully"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/hr/candidates/detail", response_model=dict)
async def get_candidate_onboarding_detail(
    candidate_id: str = Query(...),
    db = Depends(get_database)
):
    """Get detailed onboarding information for a specific candidate."""
    try:
        candidates_collection = db["candidates"]
        doc_collection = db["onboarding_documents"]
        policy_collection = db["onboarding_policies"]
        bank_collection = db["onboarding_bank_details"]
        offer_collection = db["offer_acceptances"]
        joining_collection = db["joining_instructions"]
        
        # Get candidate
        candidate = await candidates_collection.find_one({"_id": ObjectId(candidate_id)})
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Get onboarding data
        documents = await doc_collection.find({"candidate_id": candidate_id}).to_list(None)
        policies = await policy_collection.find({"candidate_id": candidate_id}).to_list(None)
        bank_details = await bank_collection.find_one({"candidate_id": candidate_id})
        offer = await offer_collection.find_one({"candidate_id": candidate_id})
        joining = await joining_collection.find_one({"candidate_id": candidate_id})
        
        detail = {
            "candidate": {
                "_id": str(candidate.get("_id")),
                "full_name": candidate.get("full_name"),
                "email": candidate.get("email"),
                "phone": candidate.get("phone")
            },
            "documents": documents or [],
            "policies": policies or [],
            "bank_details": bank_details,
            "offer_acceptance": offer,
            "joining_instructions": joining
        }
        
        return success_response(
            message="Candidate onboarding details retrieved",
            data=detail
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))