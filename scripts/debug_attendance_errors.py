#!/usr/bin/env python3
"""
Test to debug check-in errors
"""
import requests
import json
from datetime import datetime

print("=" * 70)
print("DEBUGGING EMPLOYEE CHECK-IN ERRORS")
print("=" * 70)

# Get an employee
print("\n[STEP 1] Getting employee...")
try:
    response = requests.get("http://localhost:8000/api/hr/employees")
    data = response.json()
    employees = data['data']['employees']
    emp = employees[0]
    emp_id = emp.get('_id')
    print(f"  ✓ Employee ID: {emp_id}")
except Exception as e:
    print(f"  ✗ Error: {e}")
    exit(1)

# Test with various invalid data scenarios to see error messages
test_cases = [
    {
        "name": "Valid check-in",
        "data": {
            "employee_id": emp_id,
            "date": "2026-01-20",
            "status": "present",
            "check_in": datetime.now().isoformat()
        }
    },
    {
        "name": "Invalid employee_id",
        "data": {
            "employee_id": "invalid",
            "date": "2026-01-20",
            "status": "present",
            "check_in": datetime.now().isoformat()
        }
    },
    {
        "name": "Invalid date format",
        "data": {
            "employee_id": emp_id,
            "date": "2026/01/20",
            "status": "present",
            "check_in": datetime.now().isoformat()
        }
    },
    {
        "name": "Invalid status",
        "data": {
            "employee_id": emp_id,
            "date": "2026-01-20",
            "status": "invalid_status",
            "check_in": datetime.now().isoformat()
        }
    },
    {
        "name": "Missing employee_id",
        "data": {
            "date": "2026-01-20",
            "status": "present",
            "check_in": datetime.now().isoformat()
        }
    }
]

for test_case in test_cases:
    print(f"\n[TEST] {test_case['name']}")
    print(f"  Data: {json.dumps(test_case['data'], default=str)}")
    
    try:
        response = requests.post(
            "http://localhost:8000/api/employee/attendance",
            json=test_case['data'],
            headers={"Content-Type": "application/json"}
        )
        
        print(f"  Status Code: {response.status_code}")
        result = response.json()
        
        if result.get('success'):
            print(f"  ✅ SUCCESS: {result.get('message')}")
        else:
            print(f"  ❌ FAILED: {result.get('message')}")
            if 'detail' in result:
                print(f"     Detail: {result.get('detail')}")
    except Exception as e:
        print(f"  ❌ ERROR: {e}")

print("\n" + "=" * 70)
