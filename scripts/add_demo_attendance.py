#!/usr/bin/env python3
"""
Add demo attendance records to local MongoDB
"""
from pymongo import MongoClient
from datetime import datetime, timedelta
from bson import ObjectId

# Connect to local MongoDB
client = MongoClient('mongodb://localhost:27017')
db = client['HRMS']

# Get the first employee from the database
employees = db['employees']
employee = employees.find_one()

if not employee:
    print("No employees found in database. Please create an employee first.")
    exit(1)

emp_id = employee['_id']
emp_name = employee.get('full_name', 'Unknown')
emp_dept = employee.get('department', 'Technology')

print(f"Adding attendance records for: {emp_name}")

# Create demo attendance records for the last 30 days
attendance_collection = db['attendance']
attendance_records = []

for days_ago in range(30):
    date = datetime.now() - timedelta(days=days_ago)  # Use local time instead of UTC
    
    # Most days present, some late, few half-days
    if days_ago % 10 < 7:
        status = "present"
        check_in = date.replace(hour=9, minute=0)
        check_out = date.replace(hour=17, minute=30)
    elif days_ago % 10 == 7:
        status = "late"
        check_in = date.replace(hour=9, minute=45)
        check_out = date.replace(hour=17, minute=30)
    else:
        status = "half_day"
        check_in = date.replace(hour=9, minute=0)
        check_out = date.replace(hour=13, minute=0)
    
    attendance_records.append({
        "employee_id": emp_id,
        "employee": {
            "_id": str(emp_id),
            "full_name": emp_name,
            "department": emp_dept
        },
        "date": date.replace(hour=0, minute=0, second=0, microsecond=0),
        "status": status,
        "check_in": check_in,
        "check_out": check_out,
        "notes": ""
    })

# Clear existing attendance records
deleted = attendance_collection.delete_many({})
print(f"Deleted {deleted.deleted_count} existing records")

# Insert new records
if attendance_records:
    result = attendance_collection.insert_many(attendance_records)
    print(f"Created {len(result.inserted_ids)} attendance records")
    
    # Verify
    count = attendance_collection.count_documents({})
    print(f"Total attendance records in database: {count}")
else:
    print("No records to insert")
