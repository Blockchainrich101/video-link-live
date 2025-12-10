from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from dotenv import load_dotenv

from .routers import experience, admin, rooms

ROOT_DIR = Path(__file__).parent.parent
load_dotenv(ROOT_DIR / '.env')

app = FastAPI(title="VideoLink Live Backend", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Health check endpoint (for Kubernetes liveness/readiness probes)
@app.get("/api/health", tags=["health"])
async def health_check():
    """
    Simple health endpoint for Kubernetes liveness/readiness checks.
    Returns HTTP 200 with a minimal JSON body.
    """
    return {
        "status": "ok",
        "service": "videolink-backend",
        "version": "0.1.0"
    }

# Legacy root endpoint
@app.get("/api/")
async def root():
    return {"message": "VideoLink Live API"}

# Include routers
app.include_router(experience.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(rooms.router, prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
