#!/usr/bin/env python3
"""
Check all collections in the database
"""
from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017/')
db = client['HRMS']

# List all collections
collections = db.list_collection_names()
print(f'Collections: {collections}')

for collection_name in collections:
    collection = db[collection_name]
    count = collection.count_documents({})
    print(f'{collection_name}: {count} documents')
    
    if collection_name == 'attendance' and count > 0:
        print('\nSample attendance records:')
        for record in collection.find().limit(2):
            print(record)
    elif collection_name == 'employees' and count > 0:
        print('\nSample employee records:')
        for record in collection.find().limit(1):
            print(f"ID: {record['_id']}, Name: {record.get('full_name', 'Unknown')}")