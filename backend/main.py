import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base, SessionLocal
from seed_data import seed_database
import routes_auth
import routes_student
import routes_scholarships
import routes_admin

# Create database tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="YojanaPath API",
    description="Community-Based Platform for College Students with Rule-Based Eligibility Engine",
    version="1.0.0"
)

# Enable CORS for frontend client (supports comma-separated CORS_ORIGINS in production)
_cors_env = os.getenv("CORS_ORIGINS", "").strip()
_allow_origins = [o.strip().rstrip("/") for o in _cors_env.split(",") if o.strip()] if _cors_env else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allow_origins,
    allow_credentials=False if _allow_origins == ["*"] else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(routes_auth.router)
app.include_router(routes_student.router)
app.include_router(routes_scholarships.router)
app.include_router(routes_admin.router)

@app.on_event("startup")
def startup_event():
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

@app.get("/")
def root():
    return {
        "status": "online",
        "app": "YojanaPath",
        "message": "Welcome to the YojanaPath API"
    }

@app.get("/health")
def health():
    return {"status": "ok"}
