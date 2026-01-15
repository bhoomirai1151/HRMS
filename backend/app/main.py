"""
main.py - FastAPI Application Entry Point
"""

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
import time

try:
    from app.config import settings
    from app.database import database
    from app.routes import auth, hr, employee, candidate, notification, payroll, performance, offboarding
except ImportError:
    try:
        from backend.app.config import settings
        from backend.app.database import database
        from backend.app.routes import auth, hr, employee, candidate, notification, payroll, performance, offboarding
    except ImportError:
        from app.config import settings
        from app.database import database
        from app.routes import auth, hr, employee, candidate, notification, payroll, performance, offboarding


# -------------------- Logging --------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


# -------------------- Lifespan --------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        logger.info("Starting up...")
        await database.connect()
        logger.info("✓ Database connected")
        yield
    except Exception as e:
        logger.error(f"Startup error: {e}", exc_info=True)
        raise
    finally:
        try:
            logger.info("Shutting down...")
            await database.disconnect()
            logger.info("✓ Database disconnected")
        except Exception as e:
            logger.error(f"Shutdown error: {e}", exc_info=True)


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
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- Request Logging Middleware --------------------
@app.middleware("http")
async def log_requests(request: Request, call_next):
    print(f"\n{'='*60}")
    print(f"🔵 REQUEST: {request.method} {request.url.path}")
    print(f"{'='*60}")
    
    response = await call_next(request)
    print(f"✅ STATUS: {response.status_code}")
    print(f"{'='*60}\n")
    return response


# -------------------- Routers --------------------
app.include_router(auth.router)
app.include_router(hr.router)
app.include_router(employee.router)
app.include_router(candidate.router)
app.include_router(notification.router)
app.include_router(payroll.router)
app.include_router(performance.router)
app.include_router(offboarding.router)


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
