from pymongo import MongoClient
from datetime import datetime
from bson import ObjectId

def add_sample_documents():
    MONGO_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
    
    try:
        client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
        db = client["hrms_db"]
        
        documents_collection = db["documents"]
        employees_collection = db["employees"]
        
        # Get all employees
        employees = list(employees_collection.find({}))
        
        print("\n" + "="*60)
        print("ADDING SAMPLE DOCUMENTS FOR EMPLOYEES")
        print("="*60 + "\n")
        
        sample_docs = [
            {
                "name": "Offer_Letter_Signed.pdf",
                "category": "Onboarding",
                "file_url": "/documents/offer_letter.pdf",
                "file_size": "2.4 MB",
                "file_type": "pdf",
                "uploaded_by": "HR"
            },
            {
                "name": "Payslip_Dec_2024.pdf",
                "category": "Payroll",
                "file_url": "/documents/payslip_dec.pdf",
                "file_size": "128 KB",
                "file_type": "pdf",
                "uploaded_by": "Finance"
            },
            {
                "name": "Employee_Handbook_2024.pdf",
                "category": "Policy",
                "file_url": "/documents/handbook.pdf",
                "file_size": "5.1 MB",
                "file_type": "pdf",
                "uploaded_by": "HR"
            },
            {
                "name": "ID_Card_Photo.jpg",
                "category": "Personal",
                "file_url": "/documents/id_photo.jpg",
                "file_size": "1.2 MB",
                "file_type": "jpg",
                "uploaded_by": "Employee"
            },
            {
                "name": "Tax_Declaration_2024.pdf",
                "category": "Tax",
                "file_url": "/documents/tax_declaration.pdf",
                "file_size": "450 KB",
                "file_type": "pdf",
                "uploaded_by": "Finance"
            },
            {
                "name": "Joining_Documents.pdf",
                "category": "Onboarding",
                "file_url": "/documents/joining_docs.pdf",
                "file_size": "3.8 MB",
                "file_type": "pdf",
                "uploaded_by": "HR"
            }
        ]
        
        total_added = 0
        
        for employee in employees:
            emp_id = str(employee["_id"])
            emp_name = employee.get("full_name", "Unknown")
            
            # Add 3-6 random documents for each employee
            import random
            num_docs = random.randint(3, 6)
            selected_docs = random.sample(sample_docs, num_docs)
            
            for doc in selected_docs:
                doc_data = {
                    "employee_id": emp_id,
                    "name": doc["name"],
                    "category": doc["category"],
                    "file_url": doc["file_url"],
                    "file_size": doc["file_size"],
                    "file_type": doc["file_type"],
                    "uploaded_by": doc["uploaded_by"],
                    "uploaded_at": datetime.utcnow()
                }
                
                # Check if document already exists
                existing = documents_collection.find_one({
                    "employee_id": emp_id,
                    "name": doc["name"]
                })
                
                if not existing:
                    documents_collection.insert_one(doc_data)
                    total_added += 1
            
            print(f"✓ Added {num_docs} documents for {emp_name}")
        
        print(f"\n{'='*60}")
        print(f"✓ Total documents added: {total_added}")
        print(f"{'='*60}\n")
        
        client.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    add_sample_documents()
