"""
Check job postings in database
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_jobs():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    job_postings = db["job_postings"]
    
    print("Checking job postings...")
    
    # Get all jobs
    total = await job_postings.count_documents({})
    print(f"\nTotal job postings: {total}")
    
    # Get first 5 jobs
    print("\nJob Postings:")
    async for job in job_postings.find().limit(5):
        print(f"\n  Title: {job.get('title')}")
        print(f"  Department: {job.get('department')}")
        print(f"  Status: {job.get('status')}")
        print(f"  ID: {job.get('_id')}")
    
    # Check for active status
    active_count = await job_postings.count_documents({"status": "active"})
    print(f"\n✓ Jobs with status='active': {active_count}")
    
    # Check what status values exist
    print("\nAll status values in database:")
    async for job in job_postings.find():
        status = job.get('status', 'NO STATUS FIELD')
        print(f"  - {job.get('title')}: status='{status}'")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_jobs())
