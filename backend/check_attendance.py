"""
Check attendance data structure
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_attendance():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    
    print("Sample attendance records:")
    print("="*60)
    
    count = 0
    async for att in db["attendance"].find().limit(5):
        count += 1
        print(f"\n{count}. Attendance Record:")
        print(f"   Employee ID: {att.get('employee_id')}")
        print(f"   Employee Name: {att.get('employee', {}).get('full_name', 'N/A')}")
        print(f"   Date: {att.get('date')}")
        print(f"   Status: {att.get('status')}")
        print(f"   Check In: {att.get('check_in')}")
        print(f"   Check Out: {att.get('check_out')}")
    
    total = await db["attendance"].count_documents({})
    print(f"\n{'='*60}")
    print(f"Total attendance records in database: {total}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_attendance())
