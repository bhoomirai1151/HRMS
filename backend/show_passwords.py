import base64
from pymongo import MongoClient

def show_passwords():
    # MongoDB connection (from .env file)
    MONGO_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
    
    try:
        client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
        db = client["hrms_db"]
        
        # Test connection
        client.server_info()
        
        # Get all users
        users = list(db.users.find({}))
        
        if not users:
            print("\nNo users found in database. Trying 'hrms' database...")
            db = client["hrms"]
            users = list(db.users.find({}))
        
        if not users:
            print("\nNo users found in any database!")
            return
        
        # Show first user's fields for debugging
        if users:
            print(f"\nFirst user fields: {list(users[0].keys())}\n")
        
        print("\n" + "="*60)
        print("USER CREDENTIALS FOR LOGIN")
        print("="*60 + "\n")
        
        employee_users = []
        for user in users:
            # Decode password from base64
            try:
                if 'password_hash' in user:
                    decoded_password = base64.b64decode(user['password_hash']).decode('utf-8')
                elif 'password' in user:
                    decoded_password = base64.b64decode(user['password']).decode('utf-8')
                else:
                    decoded_password = "NO PASSWORD SET"
            except Exception as e:
                decoded_password = f"ERROR DECODING: {str(e)}"
            
            print(f"Role: {user.get('role', 'N/A').upper()}")
            print(f"Email: {user.get('email', 'N/A')}")
            print(f"Password: {decoded_password}")
            print(f"Name: {user.get('full_name', 'N/A')}")
            print("-" * 60)
            
            if user.get('role') == 'employee':
                employee_users.append(user.get('email'))
        
        # Check employees collection
        print("\n" + "="*60)
        print("EMPLOYEE RECORDS IN DATABASE")
        print("="*60 + "\n")
        
        employees = list(db.employees.find({}))
        print(f"Total employees in collection: {len(employees)}\n")
        
        for emp in employees:
            email = emp.get('email', 'N/A')
            has_login = "✓ HAS LOGIN" if email in employee_users else "✗ NO LOGIN ACCOUNT"
            
            print(f"Name: {emp.get('full_name', 'N/A')}")
            print(f"Email: {email}")
            print(f"Employee ID: {emp.get('employee_id', 'N/A')}")
            print(f"Department: {emp.get('department', 'N/A')}")
            print(f"Position: {emp.get('position', 'N/A')}")
            print(f"Login Status: {has_login}")
            print("-" * 60)
        
        client.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    show_passwords()
