import sys
import os
sys.stdout.reconfigure(encoding='utf-8')
from dotenv import load_dotenv
load_dotenv()
from database import engine, Base, SessionLocal
from seed_data import seed_database
from models import User, Scholarship, StudentProfile, EligibilityResult, SavedScholarship

def run_migration():
    db_url = os.getenv("SUPABASE_DB_URL") or os.getenv("DATABASE_URL")
    if not db_url or "sqlite" in db_url.lower():
        print("[WARNING] SUPABASE_DB_URL is not configured yet in backend/.env")
        print("Please configure SUPABASE_DB_URL in backend/.env first.")
        print("Example format: postgresql://postgres.[REF]:[PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres")
        return False

    print("[MIGRATE] Connecting to Supabase PostgreSQL project...")
    try:
        # Create all tables in Supabase PostgreSQL
        Base.metadata.create_all(bind=engine)
        print("[OK] Supabase PostgreSQL Database Tables created successfully!")

        # Seed data into Supabase PostgreSQL
        db = SessionLocal()
        try:
            seed_database(db)
            sch_count = db.query(Scholarship).count()
            usr_count = db.query(User).count()
            print(f"[DONE] Migration & Seeding Complete! Supabase contains {sch_count} scholarships and {usr_count} users.")
        finally:
            db.close()
        return True
    except Exception as e:
        print(f"[ERROR] Error migrating schema to Supabase: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    run_migration()
