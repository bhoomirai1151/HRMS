"""
main.py - FastAPI Application Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging

from app.config import settings
from app.database import database
from app.routes import auth, hr, employee, candidate


# -------------------- Logging --------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


# -------------------- Lifespan --------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting up...")
    await database.connect()
    logger.info("✓ Database connected")
    yield
    logger.info("Shutting down...")
    await database.disconnect()
    logger.info("✓ Database disconnected")


# -------------------- FastAPI App --------------------
app = FastAPI(
    title="HRMS Backend API",
    description="Production-ready HRMS system with role-based access control",
    version="1.0.0",
    lifespan=lifespan
)

# ✅ CHANGE DONE:
# - Removed docs_url
# - Removed redoc_url
# - Removed openapi_url
# → This ENABLES:
#   /docs
#   /redoc
#   /openapi.json


# -------------------- CORS --------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -------------------- Routers --------------------
app.include_router(auth.router)
app.include_router(hr.router)
app.include_router(employee.router)
app.include_router(candidate.router)


# -------------------- Health --------------------
@app.get("/api/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "HRMS Backend API",
        "version": "1.0.0"
    }


# -------------------- Root --------------------
@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to HRMS Backend API",
        "docs": "/docs",
        "redoc": "/redoc",
        "health": "/api/health"
    }


# -------------------- Run --------------------
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
