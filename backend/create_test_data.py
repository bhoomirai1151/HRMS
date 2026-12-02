#!/usr/bin/env python3
"""
Create test attendance data to debug time display issue
"""
from pymongo import MongoClient
from datetime import datetime, timedelta
from bson import ObjectId

client = MongoClient('mongodb://localhost:27017/')
db = client['HRMS']

# Create a test employee first
employee_id = ObjectId()
employees_collection = db['employees']
employees_collection.insert_one({
    "_id": employee_id,
    "full_name": "Test Employee",
    "email": "test@example.com",
    "department": "Testing",
    "role": "employee"
})

print(f"Created test employee: {employee_id}")

# Create test attendance records with different time scenarios
attendance_collection = db['attendance']

# Today's record - check in now, no check out
now = datetime.now()
today_record = {
    "employee_id": employee_id,
    "employee": {
        "_id": str(employee_id),
        "full_name": "Test Employee",
        "department": "Testing"
    },
    "date": now.replace(hour=0, minute=0, second=0, microsecond=0),
    "status": "present",
    "check_in": now.replace(hour=9, minute=15, second=0, microsecond=0),  # 9:15 AM
    "check_out": None,
    "notes": "Test record for today"
}

# Yesterday's record - full day
yesterday = now - timedelta(days=1)
yesterday_record = {
    "employee_id": employee_id,
    "employee": {
        "_id": str(employee_id),
        "full_name": "Test Employee", 
        "department": "Testing"
    },
    "date": yesterday.replace(hour=0, minute=0, second=0, microsecond=0),
    "status": "present",
    "check_in": yesterday.replace(hour=8, minute=45, second=0, microsecond=0),  # 8:45 AM
    "check_out": yesterday.replace(hour=17, minute=30, second=0, microsecond=0),  # 5:30 PM
    "notes": "Test record for yesterday"
}

# Insert records
result1 = attendance_collection.insert_one(today_record)
result2 = attendance_collection.insert_one(yesterday_record)

print(f"Created attendance records: {result1.inserted_id}, {result2.inserted_id}")

# Verify the data
print("\nVerifying created data:")
for record in attendance_collection.find():
    print(f"Date: {record['date']}")
    print(f"Check-in: {record['check_in']} (Type: {type(record['check_in'])})")
    print(f"Check-out: {record['check_out']} (Type: {type(record['check_out'])})")
    if record['check_in']:
        print(f"Check-in formatted: {record['check_in'].strftime('%I:%M %p')} local time")
        # Show what timezone issues might look like
        print(f"Check-in raw: {record['check_in']}")
        print(f"Check-in UTC: {record['check_in'].strftime('%H:%M:%S UTC')}")
    print("---")