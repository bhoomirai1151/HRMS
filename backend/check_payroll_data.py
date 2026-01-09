from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from app.config import settings

async def check_payroll_data():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client['hrms_db']
    
    # Check employees
    employee_count = await db.employees.count_documents({})
    print(f'Total employees: {employee_count}')
    
    if employee_count > 0:
        employees = await db.employees.find({}, {
            '_id': 1, 
            'first_name': 1, 
            'last_name': 1, 
            'employee_id': 1,
            'email': 1
        }).limit(5).to_list(5)
        print('\nSample employees:')
        for emp in employees:
            print(f"  - {emp.get('employee_id')}: {emp.get('first_name')} {emp.get('last_name')} ({emp.get('email')})")
    
    # Check salary structures
    salary_count = await db.salary_structures.count_documents({})
    print(f'\n✓ Salary structures: {salary_count}')
    
    if salary_count > 0:
        structures = await db.salary_structures.find({}).limit(3).to_list(3)
        print('  Sample structures:')
        for struct in structures:
            print(f"    - Employee: {struct.get('employee_id')}, Basic: {struct.get('basic_salary')}")
    
    # Check payroll records
    payroll_count = await db.payroll_records.count_documents({})
    print(f'\n✓ Payroll records: {payroll_count}')
    
    if payroll_count > 0:
        records = await db.payroll_records.find({}).limit(3).to_list(3)
        print('  Sample records:')
        for record in records:
            print(f"    - {record.get('month')}/{record.get('year')}: Employee {record.get('employee_id')}, Status: {record.get('status')}")
    
    # Check payslips
    payslip_count = await db.payslips.count_documents({})
    print(f'\n✓ Payslips: {payslip_count}')

if __name__ == "__main__":
    asyncio.run(check_payroll_data())
