#!/usr/bin/env python
"""Keep running - for manual testing"""
import requests
import time

time.sleep(2)
base_url = "http://127.0.0.1:8000"

print("Testing /api/health...")
response = requests.get(f"{base_url}/api/health")
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}\n")

print("Testing POST /api/auth/login...")
response = requests.post(
    f"{base_url}/api/auth/login",
    json={"email": "hr@bhoomishrms.com", "password": "HR@123456"}
)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}\n")

print("All tests completed!")
print("Backend should still be running. Keep this window open.")

while True:
    time.sleep(10)
