"""
hr_service.py - HR Management Service

Business logic for HR operations.
"""

from app.models.hr import EmployeeCreateRequest, JobPostingRequest, CandidateStatusUpdate
from fastapi import HTTPException, status
from datetime import datetime
from bson import ObjectId


class HRService:
    """HR service for managing employees, jobs, and candidates."""
    
    def __init__(self, db):
        """
        Initialize HR service.
        
        Args:
            db: MongoDB database instance
        """
        self.db = db
        self.employees_collection = db["employees"]
        self.jobs_collection = db["job_postings"]
        self.applications_collection = db["job_applications"]
    
    async def create_employee(self, employee_data: EmployeeCreateRequest) -> dict:
        """
        Create new employee.
        
        Args:
            employee_data: Employee information
            
        Returns:
            dict: Created employee
        """
        employee = {
            "email": employee_data.email,
            "full_name": employee_data.full_name,
            "department": employee_data.department,
            "position": employee_data.position,
            "phone": employee_data.phone,
            "hire_date": employee_data.hire_date,
            "created_at": datetime.utcnow()
        }
        
        result = await self.employees_collection.insert_one(employee)
        employee["_id"] = result.inserted_id
        return employee
    
    async def get_all_employees(self, skip: int = 0, limit: int = 30) -> tuple:
        """
        Get paginated list of employees.
        
        Args:
            skip: Number to skip
            limit: Maximum to return
            
        Returns:
            tuple: (employees list, total count)
        """
        employees = await self.employees_collection.find({}).skip(skip).limit(limit).to_list(limit)
        total = await self.employees_collection.count_documents({})
        return employees, total
    
    async def get_employee_by_id(self, employee_id: str) -> dict:
        """
        Get employee by ID.
        
        Args:
            employee_id: Employee ID
            
        Returns:
            dict: Employee data
            
        Raises:
            HTTPException: If employee not found
        """
        if not ObjectId.is_valid(employee_id):
            raise HTTPException(status_code=400, detail="Invalid employee ID")
        
        employee = await self.employees_collection.find_one({"_id": ObjectId(employee_id)})
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        return employee
    
    async def update_employee(self, employee_id: str, update_data: dict) -> dict:
        """
        Update employee information.
        
        Args:
            employee_id: Employee ID
            update_data: Data to update
            
        Returns:
            dict: Updated employee
        """
        if not ObjectId.is_valid(employee_id):
            raise HTTPException(status_code=400, detail="Invalid employee ID")
        
        result = await self.employees_collection.find_one_and_update(
            {"_id": ObjectId(employee_id)},
            {"$set": update_data},
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Employee not found")
        
        return result
    
    async def create_job_posting(self, job_data: JobPostingRequest) -> dict:
        """
        Create job posting.
        
        Args:
            job_data: Job posting information
            
        Returns:
            dict: Created job posting
        """
        job = {
            "id": job_data.id,  # Custom ID provided by user
            "title": job_data.title,
            "department": job_data.department,
            "location": job_data.location,
            "type": job_data.type,
            "description": job_data.description,
            "requirements": job_data.requirements,
            "responsibilities": job_data.responsibilities,
            "salary_range": job_data.salary_range,
            "status": "active",
            "posted_date": datetime.utcnow()
        }
        
        result = await self.jobs_collection.insert_one(job)
        job["_id"] = result.inserted_id  # MongoDB generated ID
        return job
    
    async def get_all_job_postings(self, skip: int = 0, limit: int = 20) -> tuple:
        """
        Get paginated job postings.
        
        Args:
            skip: Number to skip
            limit: Maximum to return
            
        Returns:
            tuple: (jobs list, total count)
        """
        jobs = await self.jobs_collection.find({}).skip(skip).limit(limit).to_list(limit)
        total = await self.jobs_collection.count_documents({})
        return jobs, total
    
    async def get_job_posting_status(self, job_id: str) -> dict:
        """
        Get job posting status.

        Args:
            job_id: Job posting ID

        Returns:
            dict: Job posting details

        Raises:
            HTTPException: If job posting not found
        """
        # Try finding by MongoDB _id first
        if ObjectId.is_valid(job_id):
            job = await self.jobs_collection.find_one({"_id": ObjectId(job_id)})
            if job:
                return job
        
        # Try finding by custom id field
        job = await self.jobs_collection.find_one({"id": job_id})
        if not job:
            raise HTTPException(status_code=404, detail="Job posting not found")
        
        return job
    
    async def get_all_candidates(self, skip: int = 0, limit: int = 20) -> tuple:
        """
        Get all candidates with applications.
        
        Args:
            skip: Number to skip
            limit: Maximum to return
            
        Returns:
            tuple: (candidates list, total count)
        """
        # Get applications
        applications = await self.applications_collection.find({}).skip(skip).limit(limit).sort("applied_at", -1).to_list(limit)
        total = await self.applications_collection.count_documents({})
        
        # Enrich with candidate and job details
        enriched_applications = []
        users_collection = self.db["users"]
        
        for app in applications:
            # Get candidate details from users collection
            candidate = await users_collection.find_one({"_id": app["candidate_id"]})
            
            # Get job details from jobs collection
            job = await self.jobs_collection.find_one({"_id": app["job_id"]})
            
            enriched_app = {
                "_id": str(app["_id"]),
                "candidate_id": str(app["candidate_id"]),
                "job_id": str(app["job_id"]),
                "name": candidate.get("full_name", "Unknown") if candidate else "Unknown",
                "email": candidate.get("email", "N/A") if candidate else "N/A",
                "phone": candidate.get("phone", "N/A") if candidate else "N/A",
                "position": job.get("title", "N/A") if job else "N/A",
                "experience": candidate.get("experience", 0) if candidate else 0,
                "status": app.get("status", "pending"),
                "applied_date": app.get("applied_at", "").isoformat() if hasattr(app.get("applied_at"), 'isoformat') else str(app.get("applied_at", "")),
                "resume": app.get("resume_url", ""),
                "cover_letter": app.get("cover_letter", "")
            }
            enriched_applications.append(enriched_app)
        
        return enriched_applications, total
    
    async def update_candidate_status(self, application_id: str, status_data: CandidateStatusUpdate) -> dict:
        """
        Update candidate application status.
        
        Args:
            application_id: Application ID
            status_data: New status and feedback
            
        Returns:
            dict: Updated application
        """
        if not ObjectId.is_valid(application_id):
            raise HTTPException(status_code=400, detail="Invalid application ID")
        
        result = await self.applications_collection.find_one_and_update(
            {"_id": ObjectId(application_id)},
            {
                "$set": {
                    "status": status_data.status,
                    "feedback": status_data.feedback,
                    "reviewed_at": datetime.utcnow()
                }
            },
            return_document=True
        )
        
        if not result:
            raise HTTPException(status_code=404, detail="Application not found")
        
        return result
    
    async def get_candidate_application_status(self, application_id: str) -> dict:
        """
        Get candidate application status.

        Args:
            application_id: Application ID

        Returns:
            dict: Application status details

        Raises:
            HTTPException: If application not found or invalid ID
        """
        if not ObjectId.is_valid(application_id):
            print(f"Invalid ObjectId format: {application_id}")
            raise HTTPException(status_code=400, detail="Invalid application ID")

        # Try finding by _id first
        application = await self.applications_collection.find_one({"_id": ObjectId(application_id)})
        print(f"Query by _id result: {application}")
        
        # If not found, try finding by custom id field
        if not application:
            application = await self.applications_collection.find_one({"id": application_id})
            print(f"Query by id field result: {application}")
        
        if not application:
            raise HTTPException(status_code=404, detail="Application not found")

        return application
