import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

async def delete_orphaned_salary_structure():
    # MongoDB connection
    MONGODB_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
    
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client["hrms_db"]
    employees = db["employees"]
    salary_structures = db["salary_structures"]
    
    employee_id = "69648eefb982ba458f8dbfd9"
    
    print(f"\n=== Deleting Orphaned Salary Structure ===\n")
    
    # Check if employee exists
    try:
        employee = await employees.find_one({"_id": ObjectId(employee_id)})
        if employee:
            print(f"✓ Employee EXISTS - NOT deleting salary structure")
            return
        else:
            print(f"✗ Employee NOT FOUND - Proceeding to delete orphaned salary structure")
    except:
        print(f"✗ Employee NOT FOUND - Proceeding to delete orphaned salary structure")
    
    # Delete salary structure
    result = await salary_structures.delete_many({"employee_id": employee_id})
    print(f"✓ Deleted {result.deleted_count} salary structure(s) for employee ID: {employee_id}")
    
    # Show remaining salary structures
    print(f"\n=== Remaining Active Salary Structures ===\n")
    structures = await salary_structures.find({"is_active": True}).to_list(length=100)
    for struct in structures:
        employee_id = struct.get("employee_id")
        employee = await employees.find_one({"_id": ObjectId(employee_id)}) if employee_id else None
        print(f"  - {employee.get('full_name', 'Unknown')} ({employee_id}) - ₹{struct.get('net_salary', 0)}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(delete_orphaned_salary_structure())
