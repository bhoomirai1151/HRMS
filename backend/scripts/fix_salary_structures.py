"""
Fix salary structures - remove invalid ones and recreate
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

async def fix_salary_structures():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    print("=" * 60)
    print("Checking Salary Structures")
    print("=" * 60)
    
    # Get all salary structures
    salary_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    
    invalid_count = 0
    valid_count = 0
    
    for sal in salary_structures:
        emp_id = sal.get('employee_id')
        
        # Check if employee exists
        employee = await db['employees'].find_one({'_id': emp_id})
        
        if not employee:
            print(f"❌ INVALID: Structure ID {sal.get('_id')} - Employee {emp_id} not found")
            # Delete this invalid structure
            await db['salary_structures'].delete_one({'_id': sal.get('_id')})
            invalid_count += 1
        else:
            print(f"✅ VALID: {employee.get('full_name')} - {employee.get('email')}")
            valid_count += 1
    
    print("\n" + "=" * 60)
    print(f"Deleted {invalid_count} invalid salary structures")
    print(f"Kept {valid_count} valid salary structures")
    print("=" * 60)
    
    # Now show what we have
    print("\nCurrent Valid Structures:")
    remaining = await db['salary_structures'].find({'is_active': True}).to_list(100)
    for s in remaining:
        emp = await db['employees'].find_one({'_id': s.get('employee_id')})
        if emp:
            print(f"  - {emp.get('full_name')} ({emp.get('email')})")
    
    print(f"\nTotal: {len(remaining)} salary structures")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_salary_structures())
