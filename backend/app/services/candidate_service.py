"""
candidate_service.py - Candidate Service

Business logic for candidate operations.
"""

from app.models.candidate import JobApplicationRequest, CandidateProfileRequest
from fastapi import HTTPException, status
from datetime import datetime
from bson import ObjectId


class CandidateService:
    """Candidate service for managing applications and profiles."""
    
    def __init__(self, db):
        """
        Initialize candidate service.
        
        Args:
            db: MongoDB database instance
        """
        self.db = db
        self.candidates_collection = db["candidates"]
        self.applications_collection = db["job_applications"]
    
    async def apply_for_job(self, candidate_id: str, application_data: JobApplicationRequest) -> dict:
        """
        Apply for job.
        
        Args:
            candidate_id: Candidate ID
            application_data: Application information
            
        Returns:
            dict: Created application
            
        Raises:
            HTTPException: If already applied
        """
        # Check for duplicate application
        existing = await self.applications_collection.find_one({
            "candidate_id": ObjectId(candidate_id),
            "job_id": ObjectId(application_data.job_id)
        })
        
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Already applied for this job"
            )
        
        application = {
            "candidate_id": ObjectId(candidate_id),
            "job_id": ObjectId(application_data.job_id),
            "resume_url": application_data.resume_url,
            "cover_letter": application_data.cover_letter,
            "status": "pending",
            "applied_at": datetime.utcnow(),
            "reviewed_at": None,
            "feedback": None
        }
        
        result = await self.applications_collection.insert_one(application)
        application["_id"] = result.inserted_id
        return application
    
    async def get_my_applications(self, candidate_id: str, skip: int = 0, limit: int = 20) -> tuple:
        """
        Get applications for candidate.
        
        Args:
            candidate_id: Candidate ID
            skip: Number to skip
            limit: Maximum to return
            
        Returns:
            tuple: (applications list, total count)
        """
        applications = await self.applications_collection.find(
            {"candidate_id": ObjectId(candidate_id)}
        ).skip(skip).limit(limit).to_list(limit)
        
        total = await self.applications_collection.count_documents(
            {"candidate_id": ObjectId(candidate_id)}
        )
        
        return applications, total
    
    async def get_application_status(self, candidate_id: str, application_id: str) -> dict:
        """
        Get application status.
        
        Args:
            candidate_id: Candidate ID
            application_id: Application ID
            
        Returns:
            dict: Application details
            
        Raises:
            HTTPException: If application not found
        """
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        application = await self.applications_collection.find_one({
            "_id": ObjectId(application_id),
            "candidate_id": ObjectId(candidate_id)
        })
        
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return application
    
    async def get_application_by_id(self, application_id: str) -> dict:
        """
        Get application by ID only (no candidate verification).
        
        Args:
            application_id: Application ID
            
        Returns:
            dict: Application details
            
        Raises:
            HTTPException: If application not found
        """
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        application = await self.applications_collection.find_one({"_id": ObjectId(application_id)})
        
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return application
    
    async def get_profile(self, candidate_id: str) -> dict:
        """
        Get candidate profile.
        
        Args:
            candidate_id: Candidate ID
            
        Returns:
            dict: Candidate profile
            
        Raises:
            HTTPException: If candidate not found
        """
        # Try to find by ObjectId first, then by string ID
        candidate = None
        
        if ObjectId.is_valid(candidate_id):
            candidate = await self.candidates_collection.find_one({"_id": ObjectId(candidate_id)})
        
        # If not found by ObjectId, try by candidate_id string field
        if not candidate:
            candidate = await self.candidates_collection.find_one({"candidate_id": candidate_id})
        
        # If still not found, return a minimal profile with just the ID
        if not candidate:
            return {
                "_id": candidate_id,
                "candidate_id": candidate_id,
                "email": "",
                "full_name": "",
                "phone": None,
                "location": None,
                "skills": [],
                "resume_url": None,
                "experience_years": None,
                "applied_at": None
            }
        
        return candidate
    
    async def update_profile(self, candidate_id: str, profile_data: CandidateProfileRequest) -> dict:
        """
        Update candidate profile.
        
        Args:
            candidate_id: Candidate ID
            profile_data: Updated profile information
            
        Returns:
            dict: Updated candidate profile
        """
        if not ObjectId.is_valid(candidate_id):
            raise HTTPException(status_code=400, detail="Invalid candidate ID")
        
        update_data = profile_data.model_dump(exclude_unset=True)
        
        result = await self.candidates_collection.find_one_and_update(
            {"_id": ObjectId(candidate_id)},
            {"$set": update_data},
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        return result
