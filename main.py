"""
FastAPI application entry point.

On startup:
  1. Creates all database tables (if not already present)
  2. Seeds the database from startup_data.json (idempotent)
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.database import engine, SessionLocal, Base
from app.routers import companies, products
from app.services.data_loader import load_startup_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler — runs setup on startup."""
    # Create tables
    Base.metadata.create_all(bind=engine)

    # Seed initial data
    db = SessionLocal()
    try:
        load_startup_data(db)
    finally:
        db.close()

    yield  # Application is now running


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="API for managing startup company data generated with Claude AI",
    lifespan=lifespan,
)

# ─────────────────────────── CORS Middleware ───────────────────────────── #
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────── Routers ──────────────────────────────────── #
app.include_router(companies.router, prefix="/api/v1")
app.include_router(products.router, prefix="/api/v1")


@app.get("/", tags=["Health"])
async def root():
    """Health-check endpoint."""
    return {
        "status": "ok",
        "app": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health():
    """Simple health-check for Docker / load balancers."""
    return {"status": "healthy"}
