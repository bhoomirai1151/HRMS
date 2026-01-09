import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

async def check():
    client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
    db = client["hrms_db"]
    
    structures = await db.salary_structures.find({}).to_list(None)
    print(f"Total salary structures: {len(structures)}")
    
    active_structures = await db.salary_structures.find({"is_active": True}).to_list(None)
    print(f"Active salary structures: {len(active_structures)}")
    
    if structures:
        print("\nSample structure:")
        sample = structures[0]
        print(f"  employee_id: {sample.get('employee_id')}")
        print(f"  is_active: {sample.get('is_active')}")
        print(f"  basic_salary: {sample.get('basic_salary')}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check())
