"""
Check which collections exist and their counts
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_collections():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    
    print("Collections in database:")
    print("="*60)
    
    collections = await db.list_collection_names()
    for coll_name in collections:
        count = await db[coll_name].count_documents({})
        print(f"  {coll_name}: {count} records")
    
    print("\n" + "="*60)
    print("Checking attendance collection specifically:")
    
    att_count = await db["attendance"].count_documents({})
    print(f"  Total: {att_count}")
    
    # Show sample with all fields
    print("\nSample attendance record (all fields):")
    sample = await db["attendance"].find_one()
    if sample:
        for key, value in sample.items():
            print(f"  {key}: {value}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_collections())
