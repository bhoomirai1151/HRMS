#!/usr/bin/env python3
"""
Test the fix for timezone conversion
"""
from datetime import datetime

# Simulate the frontend sending UTC timestamp
frontend_timestamp = "2026-02-05T13:51:00.000Z"

print("=== Testing Timezone Fix ===")
print(f"Frontend sends: {frontend_timestamp}")

# Backend processing (old way - what was happening before)
old_way = datetime.fromisoformat(frontend_timestamp.replace('Z', '+00:00'))
print(f"Old way (UTC datetime): {old_way}")
old_stored = old_way.replace(tzinfo=None)  # Remove timezone for storage
print(f"Old way stored: {old_stored}")

# Backend processing (new way - with fix)
new_way_utc = datetime.fromisoformat(frontend_timestamp.replace('Z', '+00:00'))
print(f"New way (UTC datetime): {new_way_utc}")
new_way_local = new_way_utc.astimezone().replace(tzinfo=None)
print(f"New way stored (local time): {new_way_local}")

# Frontend display (what the user would see)
print(f"\nFrontend would display old way as: {old_stored.strftime('%I:%M %p')}")
print(f"Frontend would display new way as: {new_way_local.strftime('%I:%M %p')}")

print(f"\nExpected: If user clicked at 7:21 PM IST, they should see 7:21 PM")
print(f"Result with fix: {new_way_local.strftime('%I:%M %p')}")