"""
Script to set up sample payroll data for testing
This will:
1. Create salary structures for all employees
2. Generate payroll for January 2026
3. Create sample payslips
"""
from motor.motor_asyncio import AsyncIOMotorClient
import asyncio
from datetime import datetime
from bson import ObjectId
from app.config import settings

async def setup_payroll_data():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client['hrms_db']
    
    print("🚀 Setting up payroll data...\n")
    
    # Get all employees
    employees = await db.employees.find({}).to_list(100)
    print(f"Found {len(employees)} employees\n")
    
    if len(employees) == 0:
        print("❌ No employees found! Please add employees first.")
        return
    
    # Step 1: Create Salary Structures
    print("📋 Step 1: Creating salary structures...")
    salary_structures = []
    
    for i, emp in enumerate(employees):
        # Different salary levels
        base_salaries = [50000, 60000, 75000, 45000]
        basic = base_salaries[i % len(base_salaries)]
        
        structure = {
            "_id": ObjectId(),
            "employee_id": str(emp['_id']),
            "employee_name": f"{emp.get('first_name', 'Employee')} {emp.get('last_name', '')}".strip() or emp.get('email', 'Unknown'),
            "basic_salary": basic,
            "hra": basic * 0.4,  # 40% of basic
            "transport_allowance": 2000,
            "medical_allowance": 1500,
            "special_allowance": basic * 0.2,  # 20% of basic
            "provident_fund": basic * 0.12,  # 12% of basic
            "professional_tax": 200,
            "income_tax": basic * 0.1,  # 10% of basic (simplified)
            "esi": 0,
            "other_deductions": 0,
            "effective_date": datetime.now(),
            "status": "active",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        
        # Calculate totals
        structure['gross_salary'] = (
            structure['basic_salary'] + 
            structure['hra'] + 
            structure['transport_allowance'] + 
            structure['medical_allowance'] + 
            structure['special_allowance']
        )
        structure['total_deductions'] = (
            structure['provident_fund'] + 
            structure['professional_tax'] + 
            structure['income_tax'] + 
            structure['esi'] + 
            structure['other_deductions']
        )
        structure['net_salary'] = structure['gross_salary'] - structure['total_deductions']
        
        salary_structures.append(structure)
        print(f"  ✓ Created structure for {structure['employee_name']} - Net: ₹{structure['net_salary']:,.2f}")
    
    # Clear existing structures and insert new ones
    await db.salary_structures.delete_many({})
    await db.salary_structures.insert_many(salary_structures)
    print(f"\n✅ Created {len(salary_structures)} salary structures\n")
    
    # Step 2: Generate Payroll Records for January 2026
    print("💰 Step 2: Generating payroll records for January 2026...")
    payroll_records = []
    
    for structure in salary_structures:
        record = {
            "_id": ObjectId(),
            "employee_id": structure['employee_id'],
            "employee_name": structure['employee_name'],
            "month": 1,  # January
            "year": 2026,
            "salary_structure_id": str(structure['_id']),
            "basic_salary": structure['basic_salary'],
            "gross_salary": structure['gross_salary'],
            "total_deductions": structure['total_deductions'],
            "net_salary": structure['net_salary'],
            "working_days": 26,
            "present_days": 24,  # 24 days present
            "leaves_taken": 2,
            "overtime_hours": 0,
            "bonus": 0,
            "incentives": 0,
            "status": "approved",  # Setting to approved so it's ready to view
            "generated_date": datetime.now(),
            "approved_date": datetime.now(),
            "approved_by": "SYSTEM",
            "payment_date": None,
            "payment_mode": None,
            "transaction_id": None,
            "remarks": "Auto-generated for testing",
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        
        payroll_records.append(record)
        print(f"  ✓ Generated payroll for {record['employee_name']} - Status: {record['status']}")
    
    # Clear existing records and insert new ones
    await db.payroll_records.delete_many({"month": 1, "year": 2026})
    await db.payroll_records.insert_many(payroll_records)
    print(f"\n✅ Created {len(payroll_records)} payroll records\n")
    
    # Step 3: Generate Payslips
    print("📄 Step 3: Generating payslips...")
    payslips = []
    
    for record in payroll_records:
        payslip = {
            "_id": ObjectId(),
            "payroll_id": str(record['_id']),
            "employee_id": record['employee_id'],
            "employee_name": record['employee_name'],
            "month": record['month'],
            "year": record['year'],
            "basic_salary": record['basic_salary'],
            "gross_salary": record['gross_salary'],
            "total_deductions": record['total_deductions'],
            "net_salary": record['net_salary'],
            "working_days": record['working_days'],
            "present_days": record['present_days'],
            "payslip_number": f"PSL{record['year']}{record['month']:02d}{str(record['_id'])[-6:]}",
            "generated_date": datetime.now(),
            "status": "generated",
            "created_at": datetime.now()
        }
        
        payslips.append(payslip)
        print(f"  ✓ Generated payslip {payslip['payslip_number']} for {payslip['employee_name']}")
    
    # Clear existing payslips and insert new ones
    await db.payslips.delete_many({"month": 1, "year": 2026})
    await db.payslips.insert_many(payslips)
    print(f"\n✅ Created {len(payslips)} payslips\n")
    
    # Summary
    print("=" * 60)
    print("✅ PAYROLL SETUP COMPLETE!")
    print("=" * 60)
    print(f"✓ Salary Structures: {len(salary_structures)}")
    print(f"✓ Payroll Records: {len(payroll_records)} (January 2026, Status: approved)")
    print(f"✓ Payslips: {len(payslips)}")
    print("\n📱 Now you can:")
    print("  1. Go to HR Portal → Payroll page")
    print("  2. Select January 2026")
    print("  3. View all payroll records")
    print("  4. Go to Payslips page to see generated payslips")
    print("  5. Go to Salary Structure to see employee salary details")
    print("\n🔗 URL: http://localhost:5175")
    print("=" * 60)
    
    client.close()

if __name__ == "__main__":
    asyncio.run(setup_payroll_data())
