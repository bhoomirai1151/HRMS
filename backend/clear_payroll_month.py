"""
Clear payroll records for a specific month/year
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def clear_payroll():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    # Specify month and year to clear
    month = 1
    year = 2026
    
    print("=" * 60)
    print(f"Clearing Payroll Records for {month}/{year}")
    print("=" * 60)
    
    # Delete payroll records
    payroll_result = await db['payroll_records'].delete_many({
        "month": month,
        "year": year
    })
    
    print(f"✅ Deleted {payroll_result.deleted_count} payroll records")
    
    # Delete corresponding payslips
    payslip_result = await db['payslips'].delete_many({
        "month": month,
        "year": year
    })
    
    print(f"✅ Deleted {payslip_result.deleted_count} payslips")
    print("=" * 60)
    print("You can now generate payroll for this month again!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(clear_payroll())
