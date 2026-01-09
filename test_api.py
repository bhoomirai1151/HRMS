#!/usr/bin/env python
"""Simple API test client"""
import requests
import time

def test_endpoints():
    """Test various API endpoints"""
    base_url = "http://127.0.0.1:8000"
    time.sleep(2)
    
    endpoints = [
        ("GET", "/api/health"),
        ("POST", "/api/auth/login", {"email": "hr@bhoomishrms.com", "password": "HR@123456"}),
        ("GET", "/"),
    ]
    
    for method, path, *data in endpoints:
        url = f"{base_url}{path}"
        try:
            if method == "GET":
                print(f"Testing: {method} {path}")
                response = requests.get(url, timeout=5)
            elif method == "POST":
                body = data[0] if data else {}
                print(f"Testing: {method} {path}")
                response = requests.post(url, json=body, timeout=5)
            
            print(f"  Status: {response.status_code}")
            print(f"  Response: {response.json()}")
            print()
        except Exception as e:
            print(f"  Error: {e}")
            print()

if __name__ == "__main__":
    test_endpoints()
