#!/usr/bin/env python3
"""
Debug attendance records to check time format issues
"""
from pymongo import MongoClient
from datetime import datetime

client = MongoClient('mongodb://localhost:27017/')
db = client['HRMS']

# Get attendance records
attendance_collection = db['attendance']
count = attendance_collection.count_documents({})
print(f'Total attendance records: {count}')

# Show sample records
if count > 0:
    print('\nSample records:')
    for record in attendance_collection.find().limit(5):
        print(f'Record ID: {record.get("_id", "Unknown")}')
        print(f'Date: {record.get("date", "Unknown")}')
        check_in = record.get('check_in', 'None')
        check_out = record.get('check_out', 'None')
        print(f'Check-in: {check_in} (Type: {type(check_in).__name__})')
        print(f'Check-out: {check_out} (Type: {type(check_out).__name__})')
        print(f'Status: {record.get("status", "Unknown")}')
        if record.get('employee'):
            print(f'Employee: {record["employee"].get("full_name", "Unknown")}')
        print('---')
        
    # Find today's records
    print('\nToday\'s records:')
    today_start = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = datetime.now().replace(hour=23, minute=59, second=59, microsecond=999999)
    
    today_records = attendance_collection.find({
        "date": {"$gte": today_start, "$lte": today_end}
    })
    
    for record in today_records:
        print(f'Employee: {record.get("employee", {}).get("full_name", "Unknown")}')
        check_in = record.get('check_in')
        check_out = record.get('check_out')
        print(f'Check-in: {check_in}')
        print(f'Check-out: {check_out}')
        if check_in and hasattr(check_in, 'strftime'):
            local_time = check_in
            print(f'Check-in local: {local_time.strftime("%H:%M:%S")}')
        print('---')

print(f'\nCurrent time: {datetime.now()}')
print(f'Current UTC time: {datetime.utcnow()}')