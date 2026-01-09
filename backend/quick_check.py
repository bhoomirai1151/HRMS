from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from app.config import settings

async def quick_check():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client['hrms_db']
    
    payroll_count = await db.payroll_records.count_documents({})
    salary_count = await db.salary_structures.count_documents({})
    
    print(f'Payroll records: {payroll_count}')
    print(f'Salary structures: {salary_count}')
    
    if salary_count == 0:
        print('\n⚠️  WARNING: No salary structures! You need to create salary structures first.')
        print('   Run: python setup_payroll_data.py (this will create salary structures only)')
    elif payroll_count == 0:
        print('\n✅ Ready! Now go to the UI and click "Generate Payroll"')
    else:
        print(f'\n✓ You have {payroll_count} payroll records for viewing')
    
    client.close()

if __name__ == "__main__":
    asyncio.run(quick_check())
