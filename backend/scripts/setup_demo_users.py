"""
Setup Demo Users with Demo Data
Creates demo user accounts with sample data for testing and demonstration
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta
from passlib.context import CryptContext
from bson import ObjectId

# MongoDB connection
MONGODB_URI = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
DATABASE_NAME = "hrms_db"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def setup_demo_users():
    """Create demo users with sample data."""
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DATABASE_NAME]
    
    users_collection = db["users"]
    employees_collection = db["employees"]
    candidates_collection = db["candidates"]
    leave_requests_collection = db["leave_requests"]
    attendance_collection = db["attendance"]
    
    print("=" * 60)
    print("SETTING UP DEMO USERS")
    print("=" * 60)
    
    # Demo credentials
    demo_users = [
        {
            "email": "hr@bhoomishrms.com",
            "password": "HR@123456",
            "full_name": "Demo HR Manager",
            "role": "hr"
        },
        {
            "email": "employee@bhoomishrms.com",
            "password": "Employee@123456",
            "full_name": "Demo Employee",
            "role": "employee"
        },
        {
            "email": "candidate@bhoomishrms.com",
            "password": "Candidate@123456",
            "full_name": "Demo Candidate",
            "role": "candidate"
        }
    ]
    
    created_users = []
    
    for user_data in demo_users:
        print(f"\n📧 Setting up: {user_data['email']} ({user_data['role'].upper()})")
        
        # Check if user already exists
        existing = await users_collection.find_one({"email": user_data["email"]})
        
        if existing:
            print(f"   ⚠️  User already exists. Updating password...")
            await users_collection.update_one(
                {"email": user_data["email"]},
                {
                    "$set": {
                        "password_hash": pwd_context.hash(user_data["password"]),
                        "full_name": user_data["full_name"],
                        "role": user_data["role"],
                        "updated_at": datetime.utcnow()
                    }
                }
            )
            user_id = existing["_id"]
        else:
            print(f"   ✓ Creating new user...")
            user = {
                "email": user_data["email"],
                "password_hash": pwd_context.hash(user_data["password"]),
                "full_name": user_data["full_name"],
                "role": user_data["role"],
                "created_at": datetime.utcnow(),
                "is_demo": True  # Mark as demo account
            }
            result = await users_collection.insert_one(user)
            user_id = result.inserted_id
        
        print(f"   ✓ User ID: {user_id}")
        created_users.append({"user_id": user_id, **user_data})
    
    # Setup demo employee data
    print("\n" + "=" * 60)
    print("SETTING UP DEMO EMPLOYEE DATA")
    print("=" * 60)
    
    employee_user = next(u for u in created_users if u["role"] == "employee")
    emp_user_id = employee_user["user_id"]
    
    # Check if employee profile exists
    existing_emp = await employees_collection.find_one({"user_id": emp_user_id})
    
    if existing_emp:
        print(f"\n✓ Demo employee profile already exists")
        emp_id = existing_emp["_id"]
    else:
        print(f"\n✓ Creating demo employee profile...")
        employee = {
            "user_id": emp_user_id,
            "email": employee_user["email"],
            "full_name": employee_user["full_name"],
            "employee_id": "EMP001",
            "department": "Technology",
            "position": "Software Engineer",
            "joining_date": datetime.utcnow() - timedelta(days=365),
            "phone": "+1234567890",
            "emergency_contact": {
                "name": "Emergency Contact",
                "phone": "+1234567891",
                "relationship": "Spouse"
            },
            "leave_balance": {
                "casual": 12,
                "sick": 10,
                "earned": 15,
                "total": 37
            },
            "status": "active",
            "created_at": datetime.utcnow(),
            "is_demo": True
        }
        result = await employees_collection.insert_one(employee)
        emp_id = result.inserted_id
        print(f"   ✓ Employee ID: {emp_id}")
    
    # Create demo attendance records (last 30 days)
    print(f"\n✓ Creating demo attendance records...")
    await attendance_collection.delete_many({"employee_id": emp_id, "is_demo": True})
    
    attendance_records = []
    for days_ago in range(30):
        date = datetime.now() - timedelta(days=days_ago)  # Use local time instead of UTC
        
        # Most days present, some late, few half-days
        if days_ago % 10 < 7:
            status = "present"
            check_in = date.replace(hour=9, minute=0)
            check_out = date.replace(hour=17, minute=30)
        elif days_ago % 10 == 7:
            status = "late"
            check_in = date.replace(hour=9, minute=45)
            check_out = date.replace(hour=17, minute=30)
        else:
            status = "half_day"
            check_in = date.replace(hour=9, minute=0)
            check_out = date.replace(hour=13, minute=0)
        
        attendance_records.append({
            "employee_id": emp_id,
            "date": date.replace(hour=0, minute=0, second=0, microsecond=0),
            "status": status,
            "check_in": check_in,
            "check_out": check_out,
            "is_demo": True
        })
    
    if attendance_records:
        await attendance_collection.insert_many(attendance_records)
        print(f"   ✓ Created {len(attendance_records)} attendance records")
    
    # Create demo leave requests
    print(f"\n✓ Creating demo leave requests...")
    await leave_requests_collection.delete_many({"employee_id": emp_id, "is_demo": True})
    
    leave_requests = [
        {
            "employee_id": emp_id,
            "employee": {
                "_id": str(emp_id),
                "full_name": employee_user["full_name"],
                "email": employee_user["email"],
                "department": "Technology"
            },
            "leave_type": "Casual Leave",
            "start_date": datetime.utcnow() + timedelta(days=7),
            "end_date": datetime.utcnow() + timedelta(days=9),
            "days": 3,
            "reason": "Personal work",
            "status": "pending",
            "created_at": datetime.utcnow(),
            "is_demo": True
        },
        {
            "employee_id": emp_id,
            "employee": {
                "_id": str(emp_id),
                "full_name": employee_user["full_name"],
                "email": employee_user["email"],
                "department": "Technology"
            },
            "leave_type": "Sick Leave",
            "start_date": datetime.utcnow() - timedelta(days=5),
            "end_date": datetime.utcnow() - timedelta(days=5),
            "days": 1,
            "reason": "Medical appointment",
            "status": "approved",
            "created_at": datetime.utcnow() - timedelta(days=6),
            "is_demo": True
        }
    ]
    
    await leave_requests_collection.insert_many(leave_requests)
    print(f"   ✓ Created {len(leave_requests)} leave requests")
    
    # Setup demo candidate data
    print("\n" + "=" * 60)
    print("SETTING UP DEMO CANDIDATE DATA")
    print("=" * 60)
    
    candidate_user = next(u for u in created_users if u["role"] == "candidate")
    cand_user_id = candidate_user["user_id"]
    
    # Check if candidate profile exists
    existing_cand = await candidates_collection.find_one({"user_id": cand_user_id})
    
    if existing_cand:
        print(f"\n✓ Demo candidate profile already exists")
    else:
        print(f"\n✓ Creating demo candidate profile...")
        candidate = {
            "user_id": cand_user_id,
            "email": candidate_user["email"],
            "full_name": candidate_user["full_name"],
            "phone": "+1234567892",
            "current_location": "New York, USA",
            "experience_years": 3,
            "skills": ["Python", "JavaScript", "React", "Node.js"],
            "resume_url": "demo_resume.pdf",
            "status": "active",
            "created_at": datetime.utcnow(),
            "is_demo": True
        }
        await candidates_collection.insert_one(candidate)
        print(f"   ✓ Candidate profile created")
    
    # Summary
    print("\n" + "=" * 60)
    print("DEMO SETUP COMPLETE!")
    print("=" * 60)
    print("\n📋 Demo Credentials:")
    print("-" * 60)
    for user in demo_users:
        print(f"\n{user['role'].upper()} Portal:")
        print(f"  Email:    {user['email']}")
        print(f"  Password: {user['password']}")
    
    print("\n" + "=" * 60)
    print("✅ You can now login with these demo credentials")
    print("=" * 60)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(setup_demo_users())
