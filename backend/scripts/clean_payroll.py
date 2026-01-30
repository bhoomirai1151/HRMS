from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from app.config import settings

async def clean_payroll():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client['hrms_db']
    
    result1 = await db.payroll_records.delete_many({})
    result2 = await db.payslips.delete_many({})
    
    print(f'✓ Deleted {result1.deleted_count} payroll records')
    print(f'✓ Deleted {result2.deleted_count} payslips')
    print('\n✅ Cleaned! Now refresh your browser and try generating payroll for January 2026.')
    
    client.close()

if __name__ == "__main__":
    asyncio.run(clean_payroll())
