"""
Add employee KHUSHI to database
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

async def add_employee():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    # Employee data
    employee_data = {
        "email": "en23cs301263@medicaps.ac.in",
        "full_name": "KHUSHI",
        "department": "Engineering",
        "position": "Software Developer",
        "phone": "+91 9876543210",
        "hire_date": "2024-01-15",
        "status": "active",
        "address": "Indore, Madhya Pradesh",
        "date_of_birth": "2000-05-15",
        "emergency_contact": {
            "name": "Parent Name",
            "relationship": "Parent",
            "phone": "+91 9876543211"
        },
        "salary": 45000.00,
        "bank_details": {
            "account_number": "1234567890",
            "bank_name": "State Bank of India",
            "ifsc_code": "SBIN0001234",
            "branch": "Indore Main Branch"
        },
        "documents": [],
        "leave_balance": {
            "sick_leave": 12,
            "casual_leave": 10,
            "earned_leave": 15
        },
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    print("=" * 60)
    print("Adding Employee to Database")
    print("=" * 60)
    print(f"Email: {employee_data['email']}")
    print(f"Name: {employee_data['full_name']}")
    print(f"Department: {employee_data['department']}")
    print(f"Position: {employee_data['position']}")
    print("-" * 60)
    
    # Check if employee already exists
    existing = await db['employees'].find_one({"email": employee_data['email']})
    if existing:
        print("❌ Employee already exists in database!")
        print(f"Existing ID: {existing['_id']}")
        await client.close()
        return
    
    # Insert employee
    result = await db['employees'].insert_one(employee_data)
    print(f"✅ Employee added successfully!")
    print(f"Employee ID: {result.inserted_id}")
    print("=" * 60)
    
    # Also create a user account for login
    user_data = {
        "email": "en23cs301263@medicaps.ac.in",
        "full_name": "KHUSHI",
        "password_hash": "S0hVU0hJQDEyMzQ1Ng==",  # Base64 encoded "KHUSHI@123456"
        "role": "employee",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    # Check if user already exists
    existing_user = await db['users'].find_one({"email": user_data['email']})
    if existing_user:
        print("⚠️  User account already exists")
    else:
        user_result = await db['users'].insert_one(user_data)
        print(f"✅ User account created!")
        print(f"User ID: {user_result.inserted_id}")
        print(f"Login Email: {user_data['email']}")
        print(f"Login Password: KHUSHI@123456")
    
    print("=" * 60)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(add_employee())
