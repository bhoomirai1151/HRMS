"""
Delete the old attendance record and verify new ones
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from app.config import settings

async def fix_attendance():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    attendance_collection = db["attendance"]
    
    print("Checking attendance records...")
    
    # Delete the old record that has null check_in/check_out
    old_id = "695ceaf2745b3b9291d04023"
    try:
        result = await attendance_collection.delete_one({"_id": ObjectId(old_id)})
        if result.deleted_count > 0:
            print(f"✓ Deleted old attendance record: {old_id}")
    except:
        print("Old record not found or already deleted")
    
    # Count remaining
    total = await attendance_collection.count_documents({})
    print(f"\nTotal attendance records now: {total}")
    
    # Show samples
    print("\nSample records with check-in/check-out:")
    async for att in attendance_collection.find().limit(3):
        print(f"  - {att.get('employee', {}).get('full_name')}: {att.get('check_in')} to {att.get('check_out')}")
    
    client.close()
    print("\n✓ Done! Now test the API again.")

if __name__ == "__main__":
    asyncio.run(fix_attendance())
