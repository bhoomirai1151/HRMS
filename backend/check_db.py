"""
Check database users and employees
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def check_db():
    client = AsyncIOMotorClient('mongodb+srv://bhoomirai1511_db_user:bhoomi15112004@cluster0.bxyzvjn.mongodb.net/hrms_db')
    db = client['hrms_db']
    
    print("=" * 60)
    print("USERS in database:")
    print("=" * 60)
    users = await db['users'].find().to_list(100)
    for u in users:
        print(f"  Email: {u.get('email')}")
        print(f"  Role: {u.get('role')}")
        print(f"  ID: {u.get('_id')}")
        print(f"  Full Name: {u.get('full_name')}")
        print("-" * 40)
    
    print("\n" + "=" * 60)
    print("EMPLOYEES in database:")
    print("=" * 60)
    employees = await db['employees'].find().to_list(100)
    for e in employees:
        print(f"  Email: {e.get('email')}")
        print(f"  Full Name: {e.get('full_name')}")
        print(f"  Department: {e.get('department')}")
        print(f"  Position: {e.get('position')}")
        print("-" * 40)
    
    await client.close()

if __name__ == "__main__":
    asyncio.run(check_db())
