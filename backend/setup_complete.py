import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

async def setup_complete_data():
    client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
    db = client["hrms_db"]
    
    print("Setting up complete payroll data...\n")
    
    # Sample employees
    employees_data = [
        {
            "name": "Raj Kumar",
            "email": "raj.kumar@company.com",
            "phone": "9876543210",
            "position": "Senior Developer",
            "department": "Engineering",
            "joining_date": datetime(2023, 1, 15),
            "status": "active",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        },
        {
            "name": "Priya Sharma",
            "email": "priya.sharma@company.com",
            "phone": "9876543211",
            "position": "Manager",
            "department": "Operations",
            "joining_date": datetime(2022, 6, 1),
            "status": "active",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        },
        {
            "name": "Amit Patel",
            "email": "amit.patel@company.com",
            "phone": "9876543212",
            "position": "Developer",
            "department": "Engineering",
            "joining_date": datetime(2024, 3, 10),
            "status": "active",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        },
        {
            "name": "Sneha Reddy",
            "email": "sneha.reddy@company.com",
            "phone": "9876543213",
            "position": "HR Executive",
            "department": "Human Resources",
            "joining_date": datetime(2023, 9, 1),
            "status": "active",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
    ]
    
    # Create employees
    print("Creating employees...")
    employee_ids = []
    for emp_data in employees_data:
        result = await db.employees.insert_one(emp_data)
        employee_ids.append(result.inserted_id)
        print(f"✓ Created employee: {emp_data['name']}")
    
    print(f"\n✅ Created {len(employee_ids)} employees\n")
    
    # Create salary structures
    print("Creating salary structures...")
    structures_created = 0
    
    for i, emp_data in enumerate(employees_data):
        emp_id = employee_ids[i]
        position = emp_data["position"].lower()
        
        # Base salary based on position
        if "senior" in position or "lead" in position:
            base_salary = 80000
        elif "manager" in position:
            base_salary = 100000
        elif "developer" in position or "engineer" in position:
            base_salary = 60000
        else:
            base_salary = 50000
        
        structure = {
            "employee_id": str(emp_id),
            "employee_name": emp_data["name"],
            "employee_email": emp_data["email"],
            "basic_salary": base_salary,
            "hra": base_salary * 0.4,  # 40% of basic
            "special_allowance": base_salary * 0.15,  # 15% of basic
            "transport_allowance": 2000,
            "medical_allowance": 1500,
            "other_allowances": 0,
            "provident_fund": base_salary * 0.12,  # 12% of basic
            "professional_tax": 200,
            "income_tax": base_salary * 0.1,  # 10% of basic
            "other_deductions": 0,
            "effective_from": datetime(2025, 1, 1),
            "is_active": True,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        
        await db.salary_structures.insert_one(structure)
        structures_created += 1
        print(f"✓ Created structure for {emp_data['name']} (₹{base_salary:,}/month)")
    
    print(f"\n✅ Created {structures_created} salary structures")
    
    # Summary
    print("\n" + "="*50)
    print("DATABASE READY FOR PAYROLL GENERATION!")
    print("="*50)
    print(f"Employees: {len(employee_ids)}")
    print(f"Salary Structures: {structures_created}")
    print(f"Payroll Records: 0 (ready to generate)")
    print("\nNow go to HR Portal → Payroll → Generate Payroll")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(setup_complete_data())
