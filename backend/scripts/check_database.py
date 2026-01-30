"""
Check what data exists in the database
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def check_database():
    """Check what data exists in collections."""
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    
    print("="*60)
    print("CHECKING YOUR DATABASE")
    print("="*60)
    
    # Check users
    users_count = await db["users"].count_documents({})
    print(f"\n📁 USERS Collection: {users_count} records")
    if users_count > 0:
        print("   Sample:")
        async for user in db["users"].find().limit(3):
            print(f"   - {user['full_name']} ({user['email']}) - {user['role']}")
    
    # Check employees
    employees_count = await db["employees"].count_documents({})
    print(f"\n📁 EMPLOYEES Collection: {employees_count} records")
    if employees_count > 0:
        print("   Sample:")
        async for emp in db["employees"].find().limit(3):
            print(f"   - {emp['full_name']} ({emp['email']})")
    
    # Check leave requests
    leave_count = await db["leave_requests"].count_documents({})
    print(f"\n📁 LEAVE_REQUESTS Collection: {leave_count} records")
    if leave_count > 0:
        print("   Sample:")
        async for leave in db["leave_requests"].find().limit(3):
            emp_name = leave.get('employee', {}).get('full_name', 'Unknown')
            print(f"   - {emp_name}: {leave['leave_type']} ({leave['status']})")
    
    # Check attendance
    attendance_count = await db["attendance"].count_documents({})
    print(f"\n📁 ATTENDANCE Collection: {attendance_count} records")
    if attendance_count > 0:
        print("   Sample:")
        async for att in db["attendance"].find().limit(3):
            emp_name = att.get('employee', {}).get('full_name', 'Unknown')
            print(f"   - {emp_name}: {att['status']} on {att['date'].strftime('%Y-%m-%d')}")
    
    print("\n" + "="*60)
    print("WHAT YOUR HR PORTAL NEEDS:")
    print("="*60)
    print(f"✓ Users: {users_count} (GOOD - has data)")
    print(f"{'✓' if leave_count > 0 else '✗'} Leave Requests: {leave_count} {'(GOOD)' if leave_count > 0 else '(EMPTY - portal will show no data)'}")
    print(f"{'✓' if attendance_count > 0 else '✗'} Attendance: {attendance_count} {'(GOOD)' if attendance_count > 0 else '(EMPTY - portal will show no data)'}")
    print("="*60)
    
    if leave_count == 0 or attendance_count == 0:
        print("\n⚠️  Your database is missing leave/attendance records!")
        print("   The HR portal can't show what doesn't exist.")
        print("   Run 'python seed_mock_data.py' to create sample data")
        print("   OR manually create leave requests from the employee portal")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_database())
