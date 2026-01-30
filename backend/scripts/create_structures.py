import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
import os
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

async def create_structures():
    client = AsyncIOMotorClient(os.getenv("MONGODB_URI"))
    db = client["hrms_db"]
    
    # Get all employees
    employees = await db.employees.find({}).to_list(None)
    print(f"Found {len(employees)} employees")
    
    if not employees:
        print("No employees found! Please create employees first.")
        client.close()
        return
    
    structures_created = 0
    
    for emp in employees:
        # Check if structure already exists
        existing = await db.salary_structures.find_one({"employee_id": str(emp["_id"])})
        if existing:
            print(f"Structure already exists for {emp.get('name', 'Unknown')}")
            continue
        
        # Create salary structure based on position
        base_salary = 50000  # Default
        position = emp.get("position", "").lower()
        
        if "senior" in position or "lead" in position:
            base_salary = 80000
        elif "manager" in position:
            base_salary = 100000
        elif "developer" in position or "engineer" in position:
            base_salary = 60000
        
        structure = {
            "employee_id": str(emp["_id"]),
            "employee_name": emp.get("name", "Unknown"),
            "employee_email": emp.get("email", ""),
            "basic_salary": base_salary,
            "hra": base_salary * 0.4,  # 40% of basic
            "special_allowance": base_salary * 0.15,  # 15% of basic
            "transport_allowance": 2000,
            "medical_allowance": 1500,
            "other_allowances": 0,
            "provident_fund": base_salary * 0.12,  # 12% of basic
            "professional_tax": 200,
            "income_tax": base_salary * 0.1,  # 10% of basic (simplified)
            "other_deductions": 0,
            "effective_from": datetime(2025, 1, 1),
            "is_active": True,
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        
        result = await db.salary_structures.insert_one(structure)
        structures_created += 1
        print(f"✓ Created structure for {emp.get('name', 'Unknown')} (₹{base_salary:,})")
    
    print(f"\n✅ Created {structures_created} salary structures")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_structures())
