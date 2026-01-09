"""
Sample script to add onboarding data for testing
Run this script to create sample onboarding records in different stages
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta
from bson import ObjectId

# MongoDB connection - same as .env
MONGODB_URI = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
DATABASE_NAME = "hrms_db"

async def add_sample_data():
    # Connect to MongoDB
    client = AsyncIOMotorClient(MONGODB_URI)
    db = client[DATABASE_NAME]
    
    employees_collection = db["employees"]
    onboarding_collection = db["onboarding"]
    
    print("Fetching employees...")
    
    # Get some employees
    employees = await employees_collection.find().limit(5).to_list(length=5)
    
    if len(employees) < 3:
        print("Need at least 3 employees in the database. Please add employees first.")
        return
    
    print(f"Found {len(employees)} employees")
    
    # Clear existing onboarding records (optional)
    print("Clearing existing onboarding records...")
    await onboarding_collection.delete_many({})
    
    # Create sample onboarding records
    today = datetime.utcnow()
    
    # 1. Pre-joining candidate (joining in 7 days)
    if len(employees) > 0:
        pre_joining = {
            "employee_id": employees[0]["_id"],
            "stage": "pre_joining",
            "joining_date": today + timedelta(days=7),
            "status": "documents_pending",
            "documents_completed": 2,
            "documents_total": 5,
            "created_at": today
        }
        result = await onboarding_collection.insert_one(pre_joining)
        print(f"✓ Added pre-joining candidate: {employees[0].get('full_name', 'Unknown')}")
    
    # 2. Joining today employee
    if len(employees) > 1:
        joining_today = {
            "employee_id": employees[1]["_id"],
            "stage": "joining_day",
            "joining_date": today,
            "checked_in": True,
            "check_in_time": today.replace(hour=9, minute=0),
            "orientation_completed": False,
            "setup_completed": False,
            "tasks_completed": 3,
            "tasks_total": 10,
            "tasks": [
                {"id": "1", "title": "Complete welcome orientation", "description": "Attend the company orientation session", "completed": True},
                {"id": "2", "title": "Setup workstation", "description": "Configure laptop and tools", "completed": True},
                {"id": "3", "title": "Meet the team", "description": "Introduction meeting with team members", "completed": True},
                {"id": "4", "title": "Review company policies", "description": "Read employee handbook", "completed": False},
                {"id": "5", "title": "Setup email and accounts", "description": "Configure work email and system access", "completed": False},
                {"id": "6", "title": "Complete HR paperwork", "description": "Submit all required documents", "completed": False},
                {"id": "7", "title": "Security badge collection", "description": "Collect ID badge from security", "completed": False},
                {"id": "8", "title": "Department tour", "description": "Tour of department and facilities", "completed": False},
                {"id": "9", "title": "Manager 1-on-1", "description": "Initial meeting with direct manager", "completed": False},
                {"id": "10", "title": "Training enrollment", "description": "Enroll in required training programs", "completed": False}
            ],
            "created_at": today
        }
        result = await onboarding_collection.insert_one(joining_today)
        print(f"✓ Added joining today employee: {employees[1].get('full_name', 'Unknown')}")
    
    # 3. On probation employee
    if len(employees) > 2:
        probation_start = today - timedelta(days=30)
        probation_end = today + timedelta(days=60)
        
        on_probation = {
            "employee_id": employees[2]["_id"],
            "stage": "probation",
            "joining_date": probation_start,
            "probation_start_date": probation_start,
            "probation_end_date": probation_end,
            "probation_status": "on_track",
            "performance_rating": 4.2,
            "tasks_completed": 2,
            "tasks_total": 8,
            "tasks": [
                {"id": "1", "title": "Complete training modules", "description": "Finish all required training courses", "completed": True},
                {"id": "2", "title": "First project completion", "description": "Successfully complete assigned project", "completed": True},
                {"id": "3", "title": "30-day review", "description": "Complete first performance review", "completed": False},
                {"id": "4", "title": "60-day review", "description": "Complete second performance review", "completed": False},
                {"id": "5", "title": "90-day review", "description": "Complete final probation review", "completed": False},
                {"id": "6", "title": "Team collaboration", "description": "Demonstrate effective team collaboration", "completed": False},
                {"id": "7", "title": "Skills assessment", "description": "Complete technical skills assessment", "completed": False},
                {"id": "8", "title": "Goal setting", "description": "Define quarterly goals with manager", "completed": False}
            ],
            "documents_completed": 5,
            "documents_total": 5,
            "created_at": probation_start
        }
        result = await onboarding_collection.insert_one(on_probation)
        print(f"✓ Added probation employee: {employees[2].get('full_name', 'Unknown')}")
    
    # 4. Another pre-joining (joining in 2 days - urgent)
    if len(employees) > 3:
        pre_joining_urgent = {
            "employee_id": employees[3]["_id"],
            "stage": "pre_joining",
            "joining_date": today + timedelta(days=2),
            "status": "ready_to_join",
            "documents_completed": 5,
            "documents_total": 5,
            "created_at": today
        }
        result = await onboarding_collection.insert_one(pre_joining_urgent)
        print(f"✓ Added urgent pre-joining candidate: {employees[3].get('full_name', 'Unknown')}")
    
    # 5. Completed onboarding
    if len(employees) > 4:
        completed = {
            "employee_id": employees[4]["_id"],
            "stage": "completed",
            "joining_date": today - timedelta(days=120),
            "probation_start_date": today - timedelta(days=120),
            "probation_end_date": today - timedelta(days=30),
            "probation_status": "confirmed",
            "performance_rating": 4.7,
            "tasks_completed": 8,
            "tasks_total": 8,
            "documents_completed": 5,
            "documents_total": 5,
            "created_at": today - timedelta(days=120),
            "completed_at": today - timedelta(days=30)
        }
        result = await onboarding_collection.insert_one(completed)
        print(f"✓ Added completed onboarding: {employees[4].get('full_name', 'Unknown')}")
    
    print("\n✓ Sample onboarding data added successfully!")
    print("\nSummary:")
    print(f"  - Pre-Joining: 2 candidates")
    print(f"  - Joining Today: 1 employee")
    print(f"  - On Probation: 1 employee")
    print(f"  - Completed: 1 employee")
    
    client.close()

if __name__ == "__main__":
    print("Adding sample onboarding data...")
    asyncio.run(add_sample_data())
