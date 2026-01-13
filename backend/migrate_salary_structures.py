"""
Migrate salary structures to match the Pydantic model
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

async def migrate_salary_structures():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    print("=" * 60)
    print("Migrating Salary Structures")
    print("=" * 60)
    
    # Get all salary structures
    salary_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    
    for structure in salary_structures:
        structure_id = structure['_id']
        
        # Map old fields to new fields (if needed)
        # Expected fields: transport_allowance, provident_fund, income_tax
        # Current fields might be: conveyance_allowance, pf_employee, tds
        
        updates = {}
        
        # Map conveyance_allowance to transport_allowance
        if 'conveyance_allowance' in structure:
            updates['transport_allowance'] = structure['conveyance_allowance']
        elif 'transport_allowance' not in structure:
            updates['transport_allowance'] = 0
        
        # Map pf_employee to provident_fund
        if 'pf_employee' in structure:
            updates['provident_fund'] = structure['pf_employee']
        elif 'provident_fund' not in structure:
            updates['provident_fund'] = 0
        
        # Map tds to income_tax
        if 'tds' in structure:
            updates['income_tax'] = structure['tds']
        elif 'income_tax' not in structure:
            updates['income_tax'] = 0
        
        # Ensure effective_from is datetime
        if 'effective_from' in structure and isinstance(structure['effective_from'], str):
            try:
                updates['effective_from'] = datetime.fromisoformat(structure['effective_from'].replace('Z', '+00:00'))
            except:
                updates['effective_from'] = datetime.utcnow()
        elif 'effective_from' not in structure:
            updates['effective_from'] = datetime.utcnow()
        
        if updates:
            await db['salary_structures'].update_one(
                {'_id': structure_id},
                {'$set': updates}
            )
            print(f"✅ Migrated structure {structure_id}")
    
    print("\n" + "=" * 60)
    print("Migration Complete")
    print("=" * 60)
    
    # Verify
    print("\nVerifying structures:")
    all_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    for s in all_structures:
        emp = await db['employees'].find_one({'_id': s.get('employee_id')}) if isinstance(s.get('employee_id'), str) else None
        if not emp and s.get('employee_id'):
            from bson import ObjectId
            emp = await db['employees'].find_one({'_id': ObjectId(s.get('employee_id'))})
        
        if emp:
            print(f"  ✅ {emp.get('full_name')}")
            print(f"     - transport_allowance: {s.get('transport_allowance', 0)}")
            print(f"     - provident_fund: {s.get('provident_fund', 0)}")
            print(f"     - income_tax: {s.get('income_tax', 0)}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(migrate_salary_structures())
