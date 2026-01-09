"""
Check all users
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_users():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    users = db["users"]
    
    print("All Users:")
    
    async for user in users.find():
        print(f"\n  ID: {user.get('_id')}")
        print(f"  Email: {user.get('email')}")
        print(f"  Name: {user.get('full_name')}")
        print(f"  Role: {user.get('role')}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_users())
