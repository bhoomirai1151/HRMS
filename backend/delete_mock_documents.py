from pymongo import MongoClient

def delete_all_documents():
    MONGO_URL = "mongodb+srv://bhoomirai1511_db_user:jJxozn4Yb635cYk1@cluster0.bxyzvjn.mongodb.net/hrms_db?retryWrites=true&w=majority"
    
    try:
        client = MongoClient(MONGO_URL, serverSelectionTimeoutMS=5000)
        db = client["hrms_db"]
        
        documents_collection = db["documents"]
        
        # Count before deletion
        count_before = documents_collection.count_documents({})
        
        print("\n" + "="*60)
        print("DELETING ALL MOCK DOCUMENTS")
        print("="*60 + "\n")
        
        print(f"Documents before deletion: {count_before}")
        
        if count_before > 0:
            # Delete all documents
            result = documents_collection.delete_many({})
            print(f"\n✓ Deleted {result.deleted_count} documents")
        else:
            print("\n✓ No documents to delete")
        
        # Verify deletion
        count_after = documents_collection.count_documents({})
        print(f"Documents after deletion: {count_after}")
        
        print(f"\n{'='*60}\n")
        
        client.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    delete_all_documents()
