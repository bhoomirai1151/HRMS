"""
Fix user passwords in database by hashing them properly.
Run this once to fix existing users with plain text or incorrect passwords.
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from app.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def fix_passwords():
    """Hash all user passwords properly."""
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]  # database name
    users_collection = db["users"]
    
    # Users that need password fixes
    users_to_fix = [
        {"email": "hr@bhoomishrms.com", "password": "HR@123456"},
        {"email": "emp1@bhoomishrms.com", "password": "Emp@123456"},
        {"email": "emp2@bhoomishrms.com", "password": "Emp@123456"},
        {"email": "cand1@bhoomishrms.com", "password": "Cand@123456"},
    ]
    
    print("Fixing user passwords...")
    
    for user_info in users_to_fix:
        email = user_info["email"]
        password = user_info["password"]
        
        # Check if user exists
        user = await users_collection.find_one({"email": email})
        if user:
            # Hash the password
            hashed_password = pwd_context.hash(password)
            
            # Update user
            result = await users_collection.update_one(
                {"email": email},
                {"$set": {"password_hash": hashed_password}}
            )
            
            if result.modified_count > 0:
                print(f"✓ Fixed password for {email}")
            else:
                print(f"⚠ No update needed for {email}")
        else:
            print(f"✗ User not found: {email}")
    
    # Close connection
    client.close()
    print("\nPassword fix complete!")

if __name__ == "__main__":
    asyncio.run(fix_passwords())
