"""
Check actual salary structure fields in database
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def check_fields():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    # Get one salary structure
    structure = await db['salary_structures'].find_one({'is_active': True})
    
    if structure:
        print("Salary Structure Fields:")
        print("=" * 60)
        for key, value in structure.items():
            print(f"{key}: {type(value).__name__} = {value if not isinstance(value, dict) else '...'}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_fields())
