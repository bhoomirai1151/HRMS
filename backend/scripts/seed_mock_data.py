"""
Seed mock data for testing - Leave requests and attendance records
Based on actual employees in the database
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta
from app.config import settings

async def seed_mock_data():
    """Create mock leave requests and attendance for existing employees."""
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    
    users_collection = db["users"]
    leave_requests_collection = db["leave_requests"]
    attendance_collection = db["attendance"]
    
    print("Fetching users from database...")
    
    # Get actual users (employees)
    employees = []
    async for user in users_collection.find({"role": {"$in": ["employee", "hr"]}}):
        employees.append(user)
        print(f"  - {user['full_name']} ({user['email']}) - {user['role'].upper()}")
    
    if len(employees) == 0:
        print("No employees/users found! Please add users first.")
        return
    
    print(f"\nFound {len(employees)} users\n")
    
    # Clear existing mock data
    print("Clearing old mock data...")
    await leave_requests_collection.delete_many({})
    await attendance_collection.delete_many({})
    
    # Create leave requests
    print("\nCreating leave requests...")
    leave_types = ["Casual Leave", "Sick Leave", "Earned Leave", "Personal Leave"]
    statuses = ["pending", "approved", "rejected"]
    
    leave_requests = []
    for i, emp in enumerate(employees):
        # Create 2-3 leave requests per employee
        num_requests = 2 if i % 2 == 0 else 3
        
        for j in range(num_requests):
            start_date = datetime.now() + timedelta(days=j*10 + i*3)
            days = [1, 2, 3, 5][j % 4]
            end_date = start_date + timedelta(days=days-1)
            
            leave_request = {
                "employee_id": emp["_id"],
                "employee": {
                    "_id": str(emp["_id"]),
                    "full_name": emp["full_name"],
                    "email": emp["email"],
                    "department": emp.get("department", emp["role"].upper())
                },
                "leave_type": leave_types[j % len(leave_types)],
                "start_date": start_date,
                "end_date": end_date,
                "days": days,
                "reason": f"Need {days} day(s) off for {leave_types[j % len(leave_types)].lower()}",
                "status": statuses[j % len(statuses)],
                "created_at": datetime.now()
            }
            leave_requests.append(leave_request)
            
            print(f"  ✓ {emp['full_name']}: {leave_request['leave_type']} - {days} day(s) - {leave_request['status']}")
    
    if leave_requests:
        result = await leave_requests_collection.insert_many(leave_requests)
        print(f"\n✓ Created {len(result.inserted_ids)} leave requests")
    
    # Create attendance records for last 30 days
    print("\nCreating attendance records...")
    attendance_records = []
    
    for emp in employees:
        # Create attendance for last 30 days
        for days_ago in range(30):
            date = datetime.now() - timedelta(days=days_ago)
            
            # Randomly assign status
            status_choice = days_ago % 10
            if status_choice < 7:
                status = "present"
                check_in = date.replace(hour=9, minute=0) - timedelta(minutes=(days_ago % 30))
                check_out = date.replace(hour=17, minute=30) + timedelta(minutes=(days_ago % 30))
            elif status_choice == 7:
                status = "late"
                check_in = date.replace(hour=9, minute=30)
                check_out = date.replace(hour=17, minute=30)
            elif status_choice == 8:
                status = "half_day"
                check_in = date.replace(hour=9, minute=0)
                check_out = date.replace(hour=13, minute=0)
            else:
                status = "absent"
                check_in = None
                check_out = None
            
            attendance = {
                "employee_id": emp["_id"],
                "employee": {
                    "_id": str(emp["_id"]),
                    "full_name": emp["full_name"],
                    "email": emp["email"],
                    "department": emp.get("department", emp["role"].upper())
                },
                "date": date.replace(hour=0, minute=0, second=0, microsecond=0),
                "status": status,
                "check_in": check_in,
                "check_out": check_out,
                "notes": f"Auto-generated for {emp['full_name']}",
                "recorded_at": datetime.now()
            }
            attendance_records.append(attendance)
    
    if attendance_records:
        result = await attendance_collection.insert_many(attendance_records)
        print(f"✓ Created {len(result.inserted_ids)} attendance records ({len(employees)} employees × 30 days)")
    
    # Show summary
    print("\n" + "="*50)
    print("MOCK DATA SUMMARY")
    print("="*50)
    print(f"Total Employees: {len(employees)}")
    print(f"Total Leave Requests: {len(leave_requests)}")
    print(f"Total Attendance Records: {len(attendance_records)}")
    print("\nYou can now test:")
    print("  - Dashboard stats (employee count, pending leaves)")
    print("  - Leave management (approve/reject leaves)")
    print("  - Attendance tracking")
    print("="*50)
    
    client.close()

if __name__ == "__main__":
    print("="*50)
    print("SEEDING MOCK DATA")
    print("="*50)
    asyncio.run(seed_mock_data())
