from pymongo import MongoClient
import pprint
from datetime import datetime

client = MongoClient('mongodb://localhost:27017/')
db = client['hrms']

collections_to_check = ['leave_requests', 'documents', 'onboarding', 'resignations', 'attendance', 'employee_activities']

for collection in collections_to_check:
    count = db[collection].count_documents({})
    print(f"\n{collection.upper()}: {count} documents")
    if count > 0:
        sample = db[collection].find_one()
        print(f"Sample: ")
        pprint.pprint(sample)
    else:
        print(f"  [Empty collection]")

print("\n\nAll available collections:")
for col in db.list_collection_names():
    count = db[col].count_documents({})
    print(f"  {col}: {count}")
