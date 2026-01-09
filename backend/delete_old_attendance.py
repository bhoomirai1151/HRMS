"""
Forcefully delete old attendance record
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from app.config import settings

async def delete_old_record():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    attendance_collection = db["attendance"]
    
    old_id = "695ceaf2745b3b9291d04023"
    
    # Check if it exists
    existing = await attendance_collection.find_one({"_id": ObjectId(old_id)})
    if existing:
        print(f"Found old record: {existing}")
        print(f"  - check_in: {existing.get('check_in')}")
        print(f"  - check_out: {existing.get('check_out')}")
        
        # Delete it
        result = await attendance_collection.delete_one({"_id": ObjectId(old_id)})
        print(f"\n✓ Deleted: {result.deleted_count} record(s)")
    else:
        print("Old record not found in database!")
    
    # Double check
    verify = await attendance_collection.find_one({"_id": ObjectId(old_id)})
    if verify:
        print("\n❌ Record still exists after deletion!")
    else:
        print("\n✓ Verified: Record successfully deleted")
    
    # Show what's left
    total = await attendance_collection.count_documents({})
    print(f"\nTotal records remaining: {total}")
    
    # Show first 3 records
    print("\nFirst 3 attendance records:")
    async for att in attendance_collection.find().limit(3):
        print(f"  - ID: {att['_id']}")
        print(f"    Employee: {att.get('employee', {}).get('full_name', 'N/A')}")
        print(f"    Date: {att.get('date')}")
        print(f"    Check-in: {att.get('check_in')}")
        print(f"    Check-out: {att.get('check_out')}\n")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(delete_old_record())
