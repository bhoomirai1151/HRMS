import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

async def clear_all():
    client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
    db = client["hrms_db"]
    
    print("Clearing all sample payroll data...\n")
    
    # Delete everything
    result1 = await db.employees.delete_many({})
    result2 = await db.salary_structures.delete_many({})
    result3 = await db.payroll_records.delete_many({})
    result4 = await db.payslips.delete_many({})
    
    print(f"Deleted {result1.deleted_count} employees")
    print(f"Deleted {result2.deleted_count} salary structures")
    print(f"Deleted {result3.deleted_count} payroll records")
    print(f"Deleted {result4.deleted_count} payslips")
    print("\n✅ Database cleared. You can now add your real employees.")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(clear_all())
