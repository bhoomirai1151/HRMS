"""
Fix employee_id in salary structures - convert ObjectId to string
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId

async def fix_employee_ids():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    print("=" * 60)
    print("Fixing employee_id in Salary Structures")
    print("=" * 60)
    
    # Get all salary structures
    salary_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    
    fixed_count = 0
    
    for structure in salary_structures:
        emp_id = structure.get('employee_id')
        structure_id = structure.get('_id')
        
        # Check if employee_id is ObjectId
        if isinstance(emp_id, ObjectId):
            # Convert to string
            emp_id_str = str(emp_id)
            
            # Update the structure
            await db['salary_structures'].update_one(
                {'_id': structure_id},
                {'$set': {'employee_id': emp_id_str}}
            )
            
            print(f"✅ Fixed structure {structure_id}: {emp_id} → {emp_id_str}")
            fixed_count += 1
        else:
            print(f"⏭️  Structure {structure_id}: employee_id already string")
    
    print("\n" + "=" * 60)
    print(f"Fixed {fixed_count} salary structures")
    print("=" * 60)
    
    # Verify the fix
    print("\nVerifying all salary structures:")
    all_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    
    for s in all_structures:
        emp_id = s.get('employee_id')
        emp = await db['employees'].find_one({'_id': ObjectId(emp_id)})
        if emp:
            print(f"  ✅ {emp.get('full_name')} - employee_id: {emp_id} (type: {type(emp_id).__name__})")
        else:
            print(f"  ❌ Employee not found for ID: {emp_id}")
    
    print(f"\nTotal: {len(all_structures)} salary structures ready for payroll generation")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_employee_ids())
