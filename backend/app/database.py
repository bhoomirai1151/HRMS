"""
database.py - MongoDB Connection Management

Handles async MongoDB connection using Motor driver.
Provides singleton database instance for dependency injection.
"""

import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings


class MockDatabase:
    """In-memory mock database for testing without MongoDB. """
    
    def __init__(self):
        self.collections = {}
        self._setup_demo_data()
    
    def _setup_demo_data(self):
        """Setup demo data for candidate portal testing"""
        from datetime import datetime, timedelta
        from bson import ObjectId
        from app.core.security import hash_password
        
        # Setup users collection with proper authentication data
        users_collection = self.__getitem__("users")
        candidate_id = ObjectId('507f1f77bcf86cd799439011')
        users_collection.documents[candidate_id] = {
            "_id": candidate_id,
            "first_name": "John",
            "last_name": "Doe", 
            "full_name": "John Doe",
            "email": "candidate@bhoomishrms.com",
            "password": hash_password("Candidate@123456"),
            "role": "candidate",
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        
        # Add HR user
        hr_id = ObjectId('507f1f77bcf86cd799439020')
        users_collection.documents[hr_id] = {
            "_id": hr_id,
            "first_name": "HR",
            "last_name": "Manager", 
            "full_name": "HR Manager",
            "email": "hr@bhoomishrms.com",
            "password": hash_password("HR@123456"),
            "role": "hr",
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        
        # Add Employee user
        emp_id = ObjectId('507f1f77bcf86cd799439030')
        users_collection.documents[emp_id] = {
            "_id": emp_id,
            "first_name": "Employee",
            "last_name": "User", 
            "full_name": "Employee User",
            "email": "employee@bhoomishrms.com",
            "password": hash_password("Employee@123456"),
            "role": "employee",
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        
        # Setup job postings
        jobs_collection = self.__getitem__("job_postings")
        job_id = ObjectId('507f1f77bcf86cd799439012')
        jobs_collection.documents[job_id] = {
            "_id": job_id,
            "title": "Software Engineer",
            "department": "Engineering",
            "location": "New York, NY",
            "description": "Join our engineering team to build scalable applications using modern technologies.",
            "requirements": ["Python", "React", "Node.js", "AWS"],
            "status": "active",
            "posted_date": datetime.utcnow(),
            "type": "Full-time"
        }
        
        # Setup job applications
        apps_collection = self.__getitem__("job_applications")
        app1_id = ObjectId('507f1f77bcf86cd799439013')
        app2_id = ObjectId('507f1f77bcf86cd799439014')
        
        apps_collection.documents[app1_id] = {
            "_id": app1_id,
            "candidate_id": candidate_id,
            "job_id": job_id,
            "status": "reviewing",
            "applied_at": datetime.utcnow() - timedelta(days=3),
            "reviewed_at": datetime.utcnow() - timedelta(days=1),
            "resume_url": "demo_resume.pdf",
            "cover_letter": "I am very interested in this Software Engineer position...",
            "feedback": "Good candidate, currently under review by the technical team.",
            "score": 0.85
        }
        
        apps_collection.documents[app2_id] = {
            "_id": app2_id,
            "candidate_id": candidate_id,
            "job_id": job_id,
            "status": "shortlisted",
            "applied_at": datetime.utcnow() - timedelta(days=5),
            "reviewed_at": datetime.utcnow() - timedelta(days=2),
            "resume_url": "demo_resume.pdf", 
            "cover_letter": "I would love to contribute to your engineering team...",
            "feedback": "Excellent candidate, shortlisted for technical interview.",
            "score": 0.92
        }
    
    def __getitem__(self, key):
        if key not in self.collections:
            self.collections[key] = MockCollection()
        return self.collections[key]


class MockCollection:
    """Mock collection for in-memory storage."""
    
    def __init__(self):
        self.documents = {}
        self._counter = 0
    
    async def find_one(self, query):
        for doc in self.documents.values():
            matches = self._match_document(doc, query)
            if matches:
                return doc
        return None
    
    def find(self, query=None):
        """Return a mock cursor for find operations"""
        if query is None:
            query = {}
        matching_docs = [doc for doc in self.documents.values() if self._match_document(doc, query)]
        return MockCursor(matching_docs)
    
    async def count_documents(self, query):
        """Count documents matching query"""
        count = 0
        for doc in self.documents.values():
            if self._match_document(doc, query):
                count += 1
        return count
    
    def _match_document(self, document, query):
        """Check if document matches query"""
        if not query:
            return True
            
        for key, value in query.items():
            if key not in document:
                return False
            if document[key] != value:
                return False
        return True
    
    async def insert_one(self, document):
        self._counter += 1
        doc_id = self._counter
        document["_id"] = doc_id
        self.documents[doc_id] = document
        
        class Result:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        
        return Result(doc_id)
    
    async def insert_many(self, documents):
        """Insert multiple documents"""
        inserted_ids = []
        for doc in documents:
            result = await self.insert_one(doc)
            inserted_ids.append(result.inserted_id)
            
        class Result:
            def __init__(self, inserted_ids):
                self.inserted_ids = inserted_ids
        
        return Result(inserted_ids)
    
    async def delete_many(self, query):
        """Delete documents matching query"""
        to_delete = []
        for doc_id, doc in self.documents.items():
            if self._match_document(doc, query):
                to_delete.append(doc_id)
        
        deleted_count = len(to_delete)
        for doc_id in to_delete:
            del self.documents[doc_id]
            
        class Result:
            def __init__(self, deleted_count):
                self.deleted_count = deleted_count
                
        return Result(deleted_count)
    
    def aggregate(self, pipeline):
        """Mock aggregate method with basic pipeline support"""
        # Start with all documents
        docs = list(self.documents.values())
        
        for stage in pipeline:
            if "$match" in stage:
                # Apply match filter
                query = stage["$match"]
                docs = [doc for doc in docs if self._match_document(doc, query)]
            elif "$lookup" in stage:
                # For mock purposes, just continue - real lookups would join collections
                pass
            elif "$unwind" in stage:
                # For mock purposes, just continue
                pass
            elif "$sort" in stage:
                # Apply sorting
                sort_field = list(stage["$sort"].keys())[0]
                sort_direction = stage["$sort"][sort_field]
                docs.sort(key=lambda x: x.get(sort_field, 0), reverse=(sort_direction == -1))
            elif "$skip" in stage:
                # Apply skip
                skip_count = stage["$skip"]
                docs = docs[skip_count:]
            elif "$limit" in stage:
                # Apply limit
                limit_count = stage["$limit"]
                docs = docs[:limit_count]
        
        return MockCursor(docs)
    
    def drop(self):
        self.documents = {}
        self._counter = 0


class MockCursor:
    """Mock cursor for find operations"""
    
    def __init__(self, documents):
        self.documents = documents
        self._skip = 0
        self._limit = None
        self._sort_key = None
        self._sort_direction = 1
    
    def skip(self, count):
        """Skip documents"""
        self._skip = count
        return self
    
    def limit(self, count):
        """Limit results"""
        self._limit = count
        return self
    
    def sort(self, key, direction=1):
        """Sort results"""
        self._sort_key = key
        self._sort_direction = direction
        return self
    
    async def to_list(self, length=None):
        """Convert to list"""
        docs = self.documents.copy()
        
        # Apply sorting
        if self._sort_key:
            docs.sort(key=lambda x: x.get(self._sort_key, 0), reverse=(self._sort_direction == -1))
        
        # Apply skip
        if self._skip > 0:
            docs = docs[self._skip:]
        
        # Apply limit
        if self._limit is not None:
            docs = docs[:self._limit]
        
        return docs


class Database:
    """MongoDB database connection manager."""
    
    client = None
    db = None
    
    async def connect(self):
        """
        Connect to MongoDB.
        Called on application startup.
        """
        try:
            # Check if this is a local MongoDB connection
            if "localhost" in settings.mongodb_url or "127.0.0.1" in settings.mongodb_url:
                print("Connecting to local MongoDB...")
                try:
                    # Connect to local MongoDB
                    self.client = AsyncIOMotorClient(settings.mongodb_url, serverSelectionTimeoutMS=5000)
                    await asyncio.wait_for(self.client.admin.command('ping'), timeout=5.0)
                    self.db = self.client.get_database("HRMS")  # Use HRMS database
                    print("✓ Connected to local MongoDB successfully.")
                    return
                except Exception as local_error:
                    print(f"Local MongoDB connection failed: {str(local_error)}")
                    print("Falling back to MockDatabase for testing...")
                    self.db = MockDatabase()
                    return
                
            print("Attempting to connect to MongoDB Atlas...")
            
            # Strategy 1: Try basic connection with minimal SSL
            try:
                basic_options = {
                    'serverSelectionTimeoutMS': 6000,
                    'connectTimeoutMS': 6000,
                    'socketTimeoutMS': 12000,
                    'retryWrites': True,
                    'w': 'majority'
                }
                
                # Use basic connection string without extra TLS params
                basic_url = settings.mongodb_url.split('?')[0] + "?retryWrites=true&w=majority"
                
                self.client = AsyncIOMotorClient(basic_url, **basic_options)
                await asyncio.wait_for(self.client.admin.command('ping'), timeout=8.0)
                self.db = self.client["hrms_db"]
                print("✓ Connected to MongoDB Atlas with basic configuration.")
                return
                
            except Exception as basic_error:
                print(f"Basic connection failed: {str(basic_error)[:100]}...")
            
            # Strategy 2: Try with explicit TLS settings
            try:
                print("Attempting TLS connection...")
                
                # More permissive TLS settings
                tls_options = {
                    'serverSelectionTimeoutMS': 4000,
                    'connectTimeoutMS': 4000,
                    'socketTimeoutMS': 8000,
                    'retryWrites': True,
                    'w': 'majority',
                    'tlsInsecure': True  # Allow insecure connections for testing
                }
                
                tls_url = settings.mongodb_url.split('?')[0] + "?retryWrites=true&w=majority&tls=true&tlsInsecure=true"
                
                self.client = AsyncIOMotorClient(tls_url, **tls_options)
                await asyncio.wait_for(self.client.admin.command('ping'), timeout=6.0)
                self.db = self.client["hrms_db"]
                print("✓ Connected to MongoDB Atlas with TLS configuration.")
                return
                
            except Exception as tls_error:
                print(f"TLS connection failed: {str(tls_error)[:100]}...")
            
            # Strategy 3: Try updating PyMongo/Motor and checking SSL context
            try:
                print("Attempting connection with SSL context configuration...")
                import ssl
                
                # Create SSL context with more lenient settings
                ssl_context = ssl.create_default_context()
                ssl_context.check_hostname = False
                ssl_context.verify_mode = ssl.CERT_NONE
                
                ssl_options = {
                    'serverSelectionTimeoutMS': 3000,
                    'connectTimeoutMS': 3000,
                    'socketTimeoutMS': 6000,
                    'retryWrites': True,
                    'w': 'majority',
                    'ssl_context': ssl_context
                }
                
                self.client = AsyncIOMotorClient(settings.mongodb_url, **ssl_options)
                await asyncio.wait_for(self.client.admin.command('ping'), timeout=5.0)
                self.db = self.client["hrms_db"]
                print("✓ Connected to MongoDB Atlas with custom SSL context.")
                return
                
            except Exception as ssl_error:
                print(f"SSL context connection failed: {str(ssl_error)[:100]}...")
            
            # If all attempts fail, fall back to MockDatabase
            print("All MongoDB Atlas connection attempts failed.")
            print("This may be due to:")
            print("  - Network firewall blocking connections")
            print("  - SSL/TLS version compatibility issues") 
            print("  - MongoDB Atlas cluster configuration")
            print("  - Local Python SSL setup issues")
            print("")
            print("Falling back to MockDatabase for demo purposes...")
            
            self.db = MockDatabase()
            self.client = None
            print("✓ Using MockDatabase with pre-populated demo data.")
                    
        except Exception as e:
            print(f"Database connection error: {e}")
            print("Using MockDatabase as fallback...")
            self.db = MockDatabase()
            self.client = None
    
    async def disconnect(self):
        """
        Disconnect from MongoDB.
        Called on application shutdown.
        """
        if self.client:
            self.client.close()
    
    async def get_database(self):
        """
        Get database instance for operations.
        
        Returns:
            db: Motor async database instance
        """
        return self.db


# Global database instance
database = Database()


async def get_database():
    """
    FastAPI dependency to inject database instance.
    
    Returns:
        db: Motor async database instance
    """
    return database.db
