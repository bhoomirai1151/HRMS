"""
Check employees and their salary structures
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

async def check_employees():
    # Connect to database
    connection_string = 'mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority'
    client = AsyncIOMotorClient(connection_string)
    db = client['hrms_db']
    
    print("=" * 60)
    print("EMPLOYEES IN DATABASE")
    print("=" * 60)
    
    employees = await db['employees'].find().to_list(100)
    print(f"Total Employees: {len(employees)}\n")
    
    for emp in employees:
        print(f"Name: {emp.get('full_name')}")
        print(f"Email: {emp.get('email')}")
        print(f"ID: {emp.get('_id')}")
        print(f"Department: {emp.get('department')}")
        print(f"Position: {emp.get('position')}")
        print("-" * 40)
    
    print("\n" + "=" * 60)
    print("SALARY STRUCTURES IN DATABASE")
    print("=" * 60)
    
    salary_structures = await db['salary_structures'].find({'is_active': True}).to_list(100)
    print(f"Total Active Salary Structures: {len(salary_structures)}\n")
    
    for sal in salary_structures:
        print(f"Employee ID: {sal.get('employee_id')}")
        print(f"Basic Salary: ₹{sal.get('basic_salary', 0)}")
        print(f"Status: {'Active' if sal.get('is_active') else 'Inactive'}")
        
        # Check if this employee exists
        emp = await db['employees'].find_one({'_id': sal.get('employee_id')})
        if emp:
            print(f"Employee Name: {emp.get('full_name')}")
        else:
            print(f"⚠️ WARNING: Employee not found!")
        print("-" * 40)
    
    print("\n" + "=" * 60)
    print("EMPLOYEES WITHOUT SALARY STRUCTURE")
    print("=" * 60)
    
    emp_with_salary = [str(s.get('employee_id')) for s in salary_structures]
    
    for emp in employees:
        emp_id = str(emp.get('_id'))
        if emp_id not in emp_with_salary:
            print(f"❌ {emp.get('full_name')} ({emp.get('email')})")
            print(f"   ID: {emp_id}")
            print(f"   Position: {emp.get('position')}")
            print(f"   Department: {emp.get('department')}")
            print()
    
    client.close()

if __name__ == "__main__":
    asyncio.run(check_employees())
