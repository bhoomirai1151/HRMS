"""
Check payslips in database
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def check_payslips():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    print("=" * 60)
    print("PAYROLL RECORDS")
    print("=" * 60)
    
    # Check payroll records
    payroll_records = await db['payroll_records'].find({}).to_list(100)
    print(f"Total Payroll Records: {len(payroll_records)}\n")
    
    for record in payroll_records:
        print(f"Employee: {record.get('employee_name')}")
        print(f"Employee ID: {record.get('employee_id')}")
        print(f"Month/Year: {record.get('month')}/{record.get('year')}")
        print(f"Status: {record.get('status')}")
        print(f"Net Salary: ₹{record.get('net_salary', 0):,.2f}")
        print(f"Payable: ₹{record.get('payable_salary', 0):,.2f}")
        print("-" * 40)
    
    print("\n" + "=" * 60)
    print("PAYSLIPS")
    print("=" * 60)
    
    # Check payslips
    payslips = await db['payslips'].find({}).to_list(100)
    print(f"Total Payslips: {len(payslips)}\n")
    
    if len(payslips) == 0:
        print("⚠️  NO PAYSLIPS FOUND!")
        print("\nPayslips are only created when payroll status is changed to 'paid'")
        print("\nTo create payslips:")
        print("1. Go to HR Portal → Payroll")
        print("2. Change status to 'Approved' for each record")
        print("3. Then change status to 'Paid'")
        print("4. Payslips will be automatically generated")
    else:
        for slip in payslips:
            print(f"Employee: {slip.get('employee_name')}")
            print(f"Employee ID: {slip.get('employee_id')}")
            print(f"Month/Year: {slip.get('month')}/{slip.get('year')}")
            print(f"Net Pay: ₹{slip.get('net_pay', 0):,.2f}")
            print(f"Generated: {slip.get('generated_date')}")
            print("-" * 40)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_payslips())
