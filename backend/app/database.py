"""
database.py - MongoDB Connection Management

Handles async MongoDB connection using Motor driver.
Provides singleton database instance for dependency injection.
"""

from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings


class MockDatabase:
    """In-memory mock database for testing without MongoDB. """
    
    def __init__(self):
        self.collections = {}
    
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
            matches = all(doc.get(k) == v for k, v in query.items())
            if matches:
                return doc
        return None
    
    async def insert_one(self, document):
        self._counter += 1
        doc_id = self._counter
        document["_id"] = doc_id
        self.documents[doc_id] = document
        
        class Result:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        
        return Result(doc_id)
    
    def drop(self):
        self.documents = {}
        self._counter = 0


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
            if "localhost" in settings.mongodb_url:
                self.db = MockDatabase()
                print("Using MockDatabase for local testing.")
            else:
                self.client = AsyncIOMotorClient(settings.mongodb_url)
                self.db = self.client["hrms_db"]
                print("Connected to MongoDB Atlas.")
        except Exception as e:
            print(f"Failed to connect to MongoDB: {e}")
    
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
