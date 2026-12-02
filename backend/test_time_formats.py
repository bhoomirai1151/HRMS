#!/usr/bin/env python3
"""
Test time formatting in frontend vs backend
"""
from pymongo import MongoClient
from datetime import datetime, timezone
import json

def test_time_formats():
    client = MongoClient('mongodb://localhost:27017/')
    db = client['HRMS']
    
    attendance_collection = db['attendance']
    records = list(attendance_collection.find())
    
    print("=== Time Format Testing ===\n")
    
    for record in records:
        print(f"Employee: {record['employee']['full_name']}")
        check_in = record.get('check_in')
        check_out = record.get('check_out')
        
        if check_in:
            print(f"Database check_in: {check_in} (Type: {type(check_in)})")
            
            # Simulate backend processing (what the API would return)
            if hasattr(check_in, 'isoformat'):
                api_format = check_in.isoformat()
            else:
                api_format = str(check_in)
            print(f"API format: {api_format}")
            
            # Simulate frontend processing
            # This is what JavaScript new Date() would create
            js_date = datetime.fromisoformat(api_format.replace('Z', '+00:00'))
            frontend_display = js_date.strftime('%I:%M %p')
            print(f"Frontend display: {frontend_display}")
            
            # Check if timezone is the issue
            print(f"Original datetime timezone: {check_in.tzinfo}")
            
            # What time zone is your system in?
            local_time = check_in.replace(tzinfo=timezone.utc).astimezone()
            print(f"If interpreted as UTC, local time would be: {local_time.strftime('%I:%M %p')}")
            
            # What if it's stored as local time but displayed as UTC?
            if check_in.tzinfo is None:
                print(f"Stored as naive datetime (no timezone): {check_in.strftime('%I:%M %p')}")
                utc_version = check_in.replace(tzinfo=timezone.utc)
                print(f"If treated as UTC: {utc_version.astimezone().strftime('%I:%M %p')} local")
            
        print("-" * 50)

if __name__ == "__main__":
    test_time_formats()