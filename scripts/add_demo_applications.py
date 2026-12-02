"""
Add demo job applications for testing the candidate portal
"""
import asyncio
from datetime import datetime, timedelta
from bson import ObjectId
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

async def add_demo_applications():
    """Add demo job applications to test the candidate portal"""
    
    # MongoDB connection
    MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    DATABASE_NAME = os.getenv("DATABASE_NAME", "hr_management_system")
    
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DATABASE_NAME]
    
    try:
        # Collections
        users_collection = db["users"]
        job_postings_collection = db["job_postings"]
        job_applications_collection = db["job_applications"]
        
        # Find a candidate user
        candidate = await users_collection.find_one({"role": "candidate"})
        if not candidate:
            print("No candidate user found. Creating one...")
            candidate_id = ObjectId()
            await users_collection.insert_one({
                "_id": candidate_id,
                "first_name": "John",
                "last_name": "Doe",
                "email": "john.doe@example.com",
                "password": "$2b$12$hash_here",  # This would be properly hashed
                "role": "candidate",
                "is_active": True,
                "created_at": datetime.utcnow(),
                "profile": {
                    "phone": "+1234567890",
                    "address": "123 Main St, City, State",
                    "skills": ["Python", "React", "Node.js"],
                    "experience_years": 3
                }
            })
            candidate = {"_id": candidate_id}
        
        print(f"Using candidate: {candidate['_id']}")
        
        # Find or create job postings
        jobs = await job_postings_collection.find({"status": "active"}).to_list(length=5)
        if not jobs:
            print("No jobs found. Creating sample jobs...")
            job_ids = []
            sample_jobs = [
                {
                    "title": "Software Engineer",
                    "department": "Engineering",
                    "location": "New York, NY",
                    "description": "Join our engineering team to build scalable applications.",
                    "requirements": ["Python", "React", "AWS"],
                    "status": "active",
                    "posted_date": datetime.utcnow()
                },
                {
                    "title": "Product Manager",
                    "department": "Product",
                    "location": "San Francisco, CA",
                    "description": "Lead product development and strategy.",
                    "requirements": ["Product Management", "Analytics", "Leadership"],
                    "status": "active",
                    "posted_date": datetime.utcnow()
                },
                {
                    "title": "UX Designer",
                    "department": "Design",
                    "location": "Remote",
                    "description": "Design user-friendly interfaces and experiences.",
                    "requirements": ["Figma", "User Research", "Prototyping"],
                    "status": "active",
                    "posted_date": datetime.utcnow()
                }
            ]
            
            for job in sample_jobs:
                result = await job_postings_collection.insert_one(job)
                job_ids.append(result.inserted_id)
                jobs.append({"_id": result.inserted_id, **job})
        
        print(f"Found {len(jobs)} active jobs")
        
        # Create demo applications with different statuses
        applications_to_create = []
        statuses = ["pending", "reviewing", "shortlisted", "interview", "offered", "rejected"]
        
        for i, job in enumerate(jobs[:6]):  # Create applications for up to 6 jobs
            status = statuses[i % len(statuses)]
            applied_date = datetime.utcnow() - timedelta(days=i*2 + 1)
            
            application = {
                "candidate_id": candidate["_id"],
                "job_id": job["_id"],
                "resume_url": f"https://example.com/resume_{candidate['_id']}.pdf",
                "cover_letter": f"I am excited to apply for the {job.get('title', 'position')} role at your company...",
                "status": status,
                "applied_at": applied_date,
                "created_at": applied_date
            }
            
            # Add review date for non-pending applications
            if status != "pending":
                application["reviewed_at"] = applied_date + timedelta(days=1)
                application["feedback"] = f"Good candidate for {status} stage. Continue with next steps."
            
            # Add score for some applications
            if i % 2 == 0:
                application["score"] = 0.75 + (i * 0.05)
                
            applications_to_create.append(application)
        
        # Check if applications already exist
        existing_count = await job_applications_collection.count_documents({
            "candidate_id": candidate["_id"]
        })
        
        if existing_count > 0:
            print(f"Found {existing_count} existing applications for this candidate")
            # Update existing applications with demo data
            async for app in job_applications_collection.find({"candidate_id": candidate["_id"]}):
                status = statuses[len(applications_to_create) % len(statuses)]
                await job_applications_collection.update_one(
                    {"_id": app["_id"]},
                    {
                        "$set": {
                            "status": status,
                            "reviewed_at": datetime.utcnow() if status != "pending" else None,
                            "feedback": f"Application is in {status} stage" if status != "pending" else None,
                            "score": 0.8 if status in ["shortlisted", "interview", "offered"] else None
                        }
                    }
                )
                applications_to_create.append({"_id": str(app["_id"]), "status": status})
        else:
            # Insert new applications
            result = await job_applications_collection.insert_many(applications_to_create)
            print(f"Created {len(result.inserted_ids)} demo applications")
        
        # Display summary
        pipeline = [
            {"$match": {"candidate_id": candidate["_id"]}},
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]
        status_counts = await job_applications_collection.aggregate(pipeline).to_list(length=None)
        
        print("\nApplication Status Summary:")
        for item in status_counts:
            print(f"  {item['_id']}: {item['count']}")
        
        print(f"\nCandidate ID for testing: {candidate['_id']}")
        print("Demo applications created successfully!")
        
    except Exception as e:
        print(f"Error creating demo applications: {e}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(add_demo_applications())