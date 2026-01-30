"""
List all users in the database to see what exists.
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def list_users():
    """List all users in database."""
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    users_collection = db["users"]
    
    print("Users in database:")
    print("-" * 50)
    
    async for user in users_collection.find():
        print(f"Email: {user.get('email')}")
        print(f"  Role: {user.get('role')}")
        print(f"  Name: {user.get('full_name')}")
        print(f"  Has password_hash: {'password_hash' in user}")
        if 'password_hash' in user:
            pwd_hash = user['password_hash']
            print(f"  Password_hash (first 20 chars): {pwd_hash[:20] if len(pwd_hash) > 20 else pwd_hash}")
        print()
    
    client.close()

if __name__ == "__main__":
    asyncio.run(list_users())
