"""
Check candidates in database
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_candidates():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    users = db["users"]
    candidates = db["candidates"]
    
    print("Checking candidates...")
    
    # Get all candidate users
    print("\nCandidate Users:")
    async for user in users.find({"role": "candidate"}):
        print(f"\n  ID: {user.get('_id')}")
        print(f"  Email: {user.get('email')}")
        print(f"  Name: {user.get('full_name')}")
    
    # Get candidates collection
    print("\n\nCandidates Collection:")
    total = await candidates.count_documents({})
    print(f"Total: {total}")
    
    async for candidate in candidates.find():
        print(f"\n  ID: {candidate.get('_id')}")
        print(f"  Name: {candidate.get('full_name')}")
        print(f"  Email: {candidate.get('email')}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_candidates())
