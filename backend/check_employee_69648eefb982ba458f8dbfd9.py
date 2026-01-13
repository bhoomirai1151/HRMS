import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

async def check_employee():
    # MongoDB connection
    MONGODB_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
    
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client["hrms_db"]
    employees = db["employees"]
    salary_structures = db["salary_structures"]
    
    employee_id = "69648eefb982ba458f8dbfd9"
    
    print(f"\n=== Checking Employee: {employee_id} ===\n")
    
    # Check if employee exists
    try:
        employee = await employees.find_one({"_id": ObjectId(employee_id)})
        if employee:
            print(f"✓ Employee FOUND in employees collection")
            print(f"  - Name: {employee.get('full_name', 'N/A')}")
            print(f"  - Email: {employee.get('email', 'N/A')}")
            print(f"  - Status: {employee.get('status', 'N/A')}")
        else:
            print(f"✗ Employee NOT FOUND in employees collection")
            
            # Check if it exists with string ID
            employee_str = await employees.find_one({"_id": employee_id})
            if employee_str:
                print(f"  ! Found with STRING _id instead of ObjectId")
    except Exception as e:
        print(f"✗ Error checking employee: {e}")
    
    # Check salary structure
    print(f"\n=== Checking Salary Structure ===\n")
    salary_structure = await salary_structures.find_one({"employee_id": employee_id})
    if salary_structure:
        print(f"✓ Salary structure FOUND")
        print(f"  - Active: {salary_structure.get('is_active', False)}")
        print(f"  - Net Salary: ₹{salary_structure.get('net_salary', 0)}")
    else:
        print(f"✗ Salary structure NOT FOUND")
    
    # List all employees
    print(f"\n=== All Employees ===\n")
    all_employees = await employees.find().to_list(length=100)
    for emp in all_employees:
        print(f"  - {emp.get('full_name', 'N/A')} ({emp.get('_id')}) - {emp.get('email', 'N/A')}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_employee())
