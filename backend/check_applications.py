"""
Check job applications in database
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_applications():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    job_applications = db["job_applications"]
    
    print("Checking job applications...")
    
    # Get all applications
    total = await job_applications.count_documents({})
    print(f"\nTotal job applications: {total}")
    
    # Get first 5 applications
    print("\nJob Applications:")
    async for app in job_applications.find().limit(5):
        print(f"\n  ID: {app.get('_id')}")
        print(f"  Candidate ID: {app.get('candidate_id')}")
        print(f"  Job ID: {app.get('job_id')}")
        print(f"  Status: {app.get('status')}")
        print(f"  Applied At: {app.get('applied_at')}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_applications())
