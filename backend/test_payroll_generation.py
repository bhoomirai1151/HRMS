"""
Test script to manually call the bulk generate payroll API
"""
import requests
import json

# Configuration
API_URL = "http://127.0.0.1:8000/api/payroll/payroll/generate-bulk"
LOGIN_URL = "http://127.0.0.1:8000/api/auth/login"

# Login first to get token
print("1. Logging in...")
login_data = {
    "email": "bhoomirai1511@gmail.com",
    "password": "Bhoomi1010"
}

login_response = requests.post(LOGIN_URL, json=login_data)
print(f"   Login status: {login_response.status_code}")

if login_response.status_code == 200:
    response_data = login_response.json()
    print(f"   Response: {json.dumps(response_data, indent=2)}")
    
    # Extract token
    access_token = response_data.get('data', {}).get('access_token')
    if not access_token:
        access_token = response_data.get('access_token')
    
    if access_token:
        print(f"   ✓ Got token: {access_token[:20]}...")
        
        # Now try to generate payroll
        print("\n2. Generating payroll for January 2026...")
        headers = {
            "Authorization": f"Bearer {access_token}"
        }
        params = {
            "month": 1,
            "year": 2026
        }
        
        payroll_response = requests.post(API_URL, headers=headers, params=params)
        print(f"   Status: {payroll_response.status_code}")
        print(f"   Response: {payroll_response.text}")
        
        if payroll_response.status_code == 201:
            data = payroll_response.json()
            print(f"\n   ✅ SUCCESS! Generated {len(data)} payroll records")
        else:
            print(f"\n   ❌ FAILED! Error: {payroll_response.text}")
    else:
        print("   ❌ No access token in response!")
        print(f"   Full response: {json.dumps(response_data, indent=2)}")
else:
    print(f"   ❌ Login failed: {login_response.text}")
