#!/usr/bin/env python3
"""
End-to-end test of the timezone fix
"""
import sys
sys.path.append('.')

from pymongo import MongoClient
from datetime import datetime

def test_end_to_end():
    client = MongoClient('mongodb://localhost:27017/')
    db = client['HRMS']
    
    print("=== End-to-End Timezone Test ===")
    
    # Get current records
    attendance_collection = db['attendance']
    records = list(attendance_collection.find())
    
    for record in records:
        print(f"\nEmployee: {record['employee']['full_name']}")
        print(f"Date: {record['date']}")
        
        if record.get('check_in'):
            check_in = record['check_in']
            print(f"Check-in stored: {check_in} ({type(check_in)})")
            
            # Simulate API response (what backend sends to frontend)
            api_response = check_in.isoformat() if hasattr(check_in, 'isoformat') else str(check_in)
            print(f"API response: {api_response}")
            
            # Simulate frontend processing (what JavaScript does)
            js_date = datetime.fromisoformat(api_response) if api_response != 'None' else None
            if js_date:
                frontend_display = js_date.strftime('%I:%M %p')
                print(f"Frontend displays: {frontend_display}")
            
        if record.get('check_out'):
            check_out = record['check_out'] 
            print(f"Check-out stored: {check_out} ({type(check_out)})")
            
            # Simulate API response
            api_response = check_out.isoformat() if hasattr(check_out, 'isoformat') else str(check_out)
            print(f"API response: {api_response}")
            
            # Simulate frontend processing  
            js_date = datetime.fromisoformat(api_response) if api_response != 'None' else None
            if js_date:
                frontend_display = js_date.strftime('%I:%M %p')
                print(f"Frontend displays: {frontend_display}")

if __name__ == "__main__":
    test_end_to_end()