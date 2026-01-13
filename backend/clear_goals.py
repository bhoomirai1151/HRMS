"""
Clear goals collection to fix data compatibility issues
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def clear_goals():
    # MongoDB connection string
    MONGODB_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db"
    
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client["hrms_db"]
    
    # Clear goals collection
    result = await db["goals"].delete_many({})
    print(f"Deleted {result.deleted_count} goals")
    
    # Clear appraisals collection
    result = await db["appraisals"].delete_many({})
    print(f"Deleted {result.deleted_count} appraisals")
    
    # Clear manager_reviews collection
    result = await db["manager_reviews"].delete_many({})
    print(f"Deleted {result.deleted_count} manager reviews")
    
    print("Collections cleared successfully!")
    client.close()

if __name__ == "__main__":
    asyncio.run(clear_goals())
