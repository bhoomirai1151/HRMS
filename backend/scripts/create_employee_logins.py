import base64
from pymongo import MongoClient
from datetime import datetime

def create_employee_logins():
    # MongoDB connection
    MONGO_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
    
    try:
        client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
        db = client["hrms_db"]
        
        # Test connection
        client.server_info()
        
        # Get all employees without login accounts
        employees = list(db.employees.find({}))
        users_collection = db.users
        
        # Check existing users
        existing_emails = [user['email'] for user in users_collection.find({}, {'email': 1})]
        
        print("\n" + "="*60)
        print("CREATING LOGIN ACCOUNTS FOR EMPLOYEES")
        print("="*60 + "\n")
        
        default_password = "Welcome@123"  # Default password for all new users
        encoded_password = base64.b64encode(default_password.encode('utf-8')).decode('utf-8')
        
        created_count = 0
        skipped_count = 0
        
        for emp in employees:
            email = emp.get('email')
            full_name = emp.get('full_name')
            
            if email in existing_emails:
                print(f"✗ SKIPPED: {full_name} ({email}) - Already has login account")
                skipped_count += 1
                continue
            
            # Create user document
            user_doc = {
                "email": email,
                "full_name": full_name,
                "password_hash": encoded_password,
                "role": "employee",
                "created_at": datetime.utcnow(),
                "updated_at": datetime.utcnow()
            }
            
            # Insert into users collection
            result = users_collection.insert_one(user_doc)
            
            print(f"✓ CREATED: {full_name}")
            print(f"  Email: {email}")
            print(f"  Password: {default_password}")
            print(f"  User ID: {result.inserted_id}")
            print("-" * 60)
            
            created_count += 1
        
        print(f"\n{'='*60}")
        print(f"SUMMARY")
        print(f"{'='*60}")
        print(f"✓ Created: {created_count} new login accounts")
        print(f"✗ Skipped: {skipped_count} (already exist)")
        print(f"\nDefault Password for all new accounts: {default_password}")
        print(f"Users can change their password after first login.")
        print(f"{'='*60}\n")
        
        client.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    create_employee_logins()
