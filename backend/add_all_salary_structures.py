"""
Add salary structures for all remaining employees
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime

async def add_all_salary_structures():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    print("=" * 60)
    print("Adding Salary Structures for All Employees")
    print("=" * 60)
    
    # Get all employees
    employees = await db['employees'].find().to_list(100)
    
    # Get existing salary structures
    existing_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    existing_emp_ids = [str(s.get('employee_id')) for s in existing_structures]
    
    count = 0
    
    for employee in employees:
        emp_id = employee.get('_id')
        emp_id_str = str(emp_id)
        
        # Skip if already has salary structure
        if emp_id_str in existing_emp_ids:
            print(f"⏭️  {employee.get('full_name')} - Already has salary structure")
            continue
        
        print(f"\n➕ Creating salary structure for: {employee.get('full_name')}")
        print(f"   Email: {employee.get('email')}")
        print(f"   Position: {employee.get('position')}")
        
        # Determine basic salary based on position
        position = employee.get('position', '').lower()
        if 'senior' in position or 'lead' in position or 'manager' in position:
            basic_salary = 60000.00
        elif 'engineer' in position or 'developer' in position:
            basic_salary = 45000.00
        else:
            basic_salary = 35000.00
        
        # Create salary structure
        salary_structure = {
            "employee_id": emp_id,
            "employee_name": employee.get('full_name'),
            "basic_salary": basic_salary,
            "hra": basic_salary * 0.40,  # 40% of basic
            "da": basic_salary * 0.10,  # 10% of basic
            "conveyance_allowance": 1600.00,
            "medical_allowance": 1250.00,
            "special_allowance": basic_salary * 0.15,  # 15% of basic
            "other_allowances": 0.00,
            "pf_employee": basic_salary * 0.12,  # 12% of basic
            "pf_employer": basic_salary * 0.12,  # 12% of basic
            "esi_employee": 0.00,  # Will calculate based on gross
            "esi_employer": 0.00,  # Will calculate based on gross
            "professional_tax": 200.00,
            "tds": 0.00,
            "other_deductions": 0.00,
            "effective_from": employee.get('hire_date', '2024-01-01'),
            "is_active": True,
            "created_by": None,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        
        # Calculate gross salary
        gross_salary = (
            salary_structure['basic_salary'] +
            salary_structure['hra'] +
            salary_structure['da'] +
            salary_structure['conveyance_allowance'] +
            salary_structure['medical_allowance'] +
            salary_structure['special_allowance'] +
            salary_structure['other_allowances']
        )
        
        # Update ESI based on gross
        salary_structure['esi_employee'] = gross_salary * 0.0075  # 0.75%
        salary_structure['esi_employer'] = gross_salary * 0.0325  # 3.25%
        
        # Calculate total deductions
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
        
        print(f"   Basic: ₹{basic_salary:,.2f} | Gross: ₹{gross_salary:,.2f} | Net: ₹{net_salary:,.2f}")
        
        # Insert salary structure
        result = await db['salary_structures'].insert_one(salary_structure)
        print(f"   ✅ Created with ID: {result.inserted_id}")
        count += 1
    
    print("\n" + "=" * 60)
    print(f"✅ Created {count} new salary structures")
    print("=" * 60)
    
    # Show summary
    print("\nFinal Summary:")
    all_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    print(f"Total Active Salary Structures: {len(all_structures)}")
    print(f"Total Employees: {len(employees)}")
    
    if len(all_structures) == len(employees):
        print("✅ All employees now have salary structures!")
        print("You can generate payroll for all employees!")
    else:
        print(f"⚠️  {len(employees) - len(all_structures)} employees still missing salary structures")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(add_all_salary_structures())
