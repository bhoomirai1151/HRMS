#!/usr/bin/env python3
"""
Fix existing attendance records with wrong timestamps
"""
from pymongo import MongoClient
from datetime import datetime, timezone

def fix_existing_timestamps():
    client = MongoClient('mongodb://localhost:27017/')
    db = client['HRMS']
    attendance_collection = db['attendance']
    
    print("=== Fixing Existing Attendance Records ===")
    
    # Find all records
    records = list(attendance_collection.find())
    print(f"Found {len(records)} records to fix")
    
    for record in records:
        update_fields = {}
        
        # Fix check_in if it exists
        if record.get('check_in') and isinstance(record['check_in'], datetime):
            old_check_in = record['check_in']
            # Assume the stored time was meant to be UTC and convert to local
            check_in_utc = old_check_in.replace(tzinfo=timezone.utc)
            check_in_local = check_in_utc.astimezone().replace(tzinfo=None)
            update_fields['check_in'] = check_in_local
            print(f"Fixed check_in: {old_check_in} -> {check_in_local}")
        
        # Fix check_out if it exists  
        if record.get('check_out') and isinstance(record['check_out'], datetime):
            old_check_out = record['check_out']
            # Assume the stored time was meant to be UTC and convert to local
            check_out_utc = old_check_out.replace(tzinfo=timezone.utc)
            check_out_local = check_out_utc.astimezone().replace(tzinfo=None)
            update_fields['check_out'] = check_out_local
            print(f"Fixed check_out: {old_check_out} -> {check_out_local}")
        
        # Update the record if there are changes
        if update_fields:
            result = attendance_collection.update_one(
                {'_id': record['_id']},
                {'$set': update_fields}
            )
            print(f"Updated record for employee {record['employee']['full_name']}")
    
    print("=== Fix Complete ===")
    
    # Verify the fix
    print("\nVerifying fixed records:")
    for record in attendance_collection.find():
        print(f"Employee: {record['employee']['full_name']}")
        if record.get('check_in'):
            print(f"  Check-in: {record['check_in'].strftime('%I:%M %p')}")
        if record.get('check_out'):
            print(f"  Check-out: {record['check_out'].strftime('%I:%M %p')}")

if __name__ == "__main__":
    fix_existing_timestamps()