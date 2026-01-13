"""
Add salary structure for KHUSHI
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime

async def add_salary_structure():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    # KHUSHI's employee ID
    employee_id = ObjectId("69648eefb982ba458f8dbfd9")
    
    print("=" * 60)
    print("Adding Salary Structure for KHUSHI")
    print("=" * 60)
    
    # Check if employee exists
    employee = await db['employees'].find_one({"_id": employee_id})
    if not employee:
        print("❌ Employee not found!")
        client.close()
        return
    
    print(f"Employee: {employee.get('full_name')}")
    print(f"Email: {employee.get('email')}")
    print(f"Position: {employee.get('position')}")
    print("-" * 60)
    
    # Create salary structure
    salary_structure = {
        "employee_id": employee_id,
        "employee_name": employee.get('full_name'),
        "basic_salary": 45000.00,
        "hra": 18000.00,  # 40% of basic
        "da": 4500.00,  # 10% of basic
        "conveyance_allowance": 1600.00,
        "medical_allowance": 1250.00,
        "special_allowance": 5000.00,
        "other_allowances": 0.00,
        "pf_employee": 5400.00,  # 12% of basic
        "pf_employer": 5400.00,  # 12% of basic
        "esi_employee": 750.00,  # 0.75% of gross
        "esi_employer": 3250.00,  # 3.25% of gross
        "professional_tax": 200.00,
        "tds": 0.00,
        "other_deductions": 0.00,
        "effective_from": "2024-01-15",
        "is_active": True,
        "created_by": None,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    # Calculate totals
    gross_salary = (
        salary_structure['basic_salary'] +
        salary_structure['hra'] +
        salary_structure['da'] +
        salary_structure['conveyance_allowance'] +
        salary_structure['medical_allowance'] +
        salary_structure['special_allowance'] +
        salary_structure['other_allowances']
    )
    
    total_deductions = (
        salary_structure['pf_employee'] +
        salary_structure['esi_employee'] +
        salary_structure['professional_tax'] +
        salary_structure['tds'] +
        salary_structure['other_deductions']
    )
    
    net_salary = gross_salary - total_deductions
    
    salary_structure['gross_salary'] = gross_salary
    salary_structure['total_deductions'] = total_deductions
    salary_structure['net_salary'] = net_salary
    
    print(f"\nSalary Breakdown:")
    print(f"Basic Salary: ₹{salary_structure['basic_salary']:,.2f}")
    print(f"Gross Salary: ₹{gross_salary:,.2f}")
    print(f"Total Deductions: ₹{total_deductions:,.2f}")
    print(f"Net Salary: ₹{net_salary:,.2f}")
    print("-" * 60)
    
    # Check if salary structure already exists
    existing = await db['salary_structures'].find_one({
        "employee_id": employee_id,
        "is_active": True
    })
    
    if existing:
        print("⚠️ Active salary structure already exists!")
        print(f"Existing ID: {existing['_id']}")
        client.close()
        return
    
    # Insert salary structure
    result = await db['salary_structures'].insert_one(salary_structure)
    print(f"✅ Salary structure created successfully!")
    print(f"Structure ID: {result.inserted_id}")
    print("=" * 60)
    print("You can now generate payroll for KHUSHI!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(add_salary_structure())
