"""
main_simple.py - Simplified FastAPI Application for Testing
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="HRMS API",
    description="Human Resource Management System API",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    """Health check endpoint"""
    return {"message": "HRMS API is running", "status": "ok"}

@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy", "service": "HRMS Backend"}

# Simple auth endpoint for testing
@app.post("/api/auth/login")
async def simple_login(login_data: dict):
    """Simple login endpoint for testing"""
    email = login_data.get("email", "").lower()
    password = login_data.get("password", "")
    
    # Mock credentials
    valid_users = {
        "candidate@bhoomishrms.com": {
            "password": "Candidate@123456",
            "role": "candidate",
            "name": "John Doe",
            "id": "507f1f77bcf86cd799439011"
        },
        "hr@bhoomishrms.com": {
            "password": "HR@123456", 
            "role": "hr",
            "name": "HR Manager",
            "id": "507f1f77bcf86cd799439020"
        },
        "employee@bhoomishrms.com": {
            "password": "Employee@123456",
            "role": "employee", 
            "name": "Employee User",
            "id": "507f1f77bcf86cd799439030"
        }
    }
    
    if email not in valid_users:
        return {"success": False, "message": "Invalid email or password"}, 401
        
    user = valid_users[email]
    if user["password"] != password:
        return {"success": False, "message": "Invalid email or password"}, 401
    
    return {
        "success": True,
        "message": "Login successful", 
        "data": {
            "access_token": f"mock_token_{user['id']}",
            "refresh_token": f"refresh_token_{user['id']}",
            "user": {
                "_id": user["id"],
                "email": email,
                "role": user["role"],
                "full_name": user["name"]
            }
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main_simple:app", host="127.0.0.1", port=8000, reload=True)