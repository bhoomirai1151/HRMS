import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

async def check_all():
    client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
    db = client["hrms_db"]
    
    collections = await db.list_collection_names()
    print(f"Collections in hrms_db: {collections}\n")
    
    for coll_name in collections:
        count = await db[coll_name].count_documents({})
        print(f"{coll_name}: {count} documents")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_all())
