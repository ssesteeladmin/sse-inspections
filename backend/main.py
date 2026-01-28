"""
SSE Equipment Inspection System - Main Application
"""
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.database import engine, Base
from app.api import inspections, equipment

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup
    Base.metadata.create_all(bind=engine)
    print("Database tables created/verified")
    yield

app = FastAPI(
    title="SSE Equipment Inspection System",
    description="Digital inspection forms for telehandlers and other equipment",
    version="1.0.0",
    lifespan=lifespan
)

# CORS - allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Will restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(equipment.router, prefix="/api", tags=["Equipment"])
app.include_router(inspections.router, prefix="/api", tags=["Inspections"])

@app.get("/")
def root():
    return {
        "message": "SSE Equipment Inspection System",
        "version": "1.0.0",
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
