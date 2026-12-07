import os
import time
import logging
from pathlib import Path
from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

logger = logging.getLogger("uvicorn")

# Ensure backend/.env is loaded regardless of current working directory
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")

IS_PRODUCTION = os.getenv("ENVIRONMENT", "").lower() == "production" or os.getenv("RENDER", "").lower() == "true"
DATABASE_URL = os.getenv("SUPABASE_DB_URL") or os.getenv("DATABASE_URL")
SQLITE_URL = f"sqlite:///{BASE_DIR / 'scholarships_supabase.db'}"

engine = None

if DATABASE_URL and not DATABASE_URL.startswith("sqlite"):
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
    
    # Try connecting with retries (in case Supabase is resuming or waking up)
    max_retries = 3
    connected = False
    for attempt in range(1, max_retries + 1):
        try:
            test_engine = create_engine(
                DATABASE_URL,
                pool_pre_ping=True,
                pool_recycle=300,
                connect_args={"connect_timeout": 10}
            )
            with test_engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            engine = test_engine
            connected = True
            print(f"[Database] Successfully connected to remote Supabase PostgreSQL database (attempt {attempt}).")
            break
        except Exception as e:
            print(f"[Database] Connection attempt {attempt}/{max_retries} to Supabase failed: {e}")
            if attempt < max_retries:
                time.sleep(2)
    
    if not connected:
        if IS_PRODUCTION:
            raise RuntimeError("Production error: Could not connect to remote PostgreSQL database (SUPABASE_DB_URL).")
        print("[Database] Warning: Supabase remote connection failed after retries. Falling back to local SQLite database.")
        DATABASE_URL = SQLITE_URL
        engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
else:
    if IS_PRODUCTION:
        raise RuntimeError("Production error: SUPABASE_DB_URL environment variable is required.")
    DATABASE_URL = SQLITE_URL
    engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
