#!/usr/bin/env python3
import sys
import os
from pathlib import Path

# Add the backend directory to sys.path
backend_path = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_path))

# Set environment variables
os.chdir(Path(__file__).parent)

# Import and run uvicorn
import uvicorn
from app.main import app

if __name__ == "__main__":
    print("Starting HRMS Backend Server on http://127.0.0.1:8000")
    uvicorn.run(app, host="127.0.0.1", port=8000, reload=False)
