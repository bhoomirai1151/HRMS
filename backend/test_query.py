"""
Test the exact query the API is using
"""

import asyncio
from datetime import datetime
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

async def test_query():
    client = AsyncIOMotorClient(settings.mongodb_url)
    db = client["hrms"]
    attendance_collection = db["attendance"]
    
    print("Testing API query logic:")
    print("="*60)
    
    # Test 1: Query with no date filter (what API does now)
    query1 = {}
    count1 = await attendance_collection.count_documents(query1)
    print(f"\n1. Query with no filter: {count1} records")
    
    # Get sample
    cursor1 = attendance_collection.find(query1).limit(5).sort("date", -1)
    records1 = await cursor1.to_list(length=5)
    for rec in records1[:2]:
        print(f"   - {rec.get('employee', {}).get('full_name')}: {rec.get('date')} | check_in: {rec.get('check_in')}")
    
    # Test 2: Query for today (what API was doing before)
    today = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    query2 = {
        "date": {
            "$gte": today,
            "$lt": today.replace(hour=23, minute=59, second=59, microsecond=999999)
        }
    }
    count2 = await attendance_collection.count_documents(query2)
    print(f"\n2. Query for today's date: {count2} records")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(test_query())
