"""Quick Supabase connection test - tries multiple hostname formats."""
import sys
sys.stdout.reconfigure(encoding='utf-8')
import os
from dotenv import load_dotenv
load_dotenv()

from sqlalchemy import create_engine, text

db_url = os.getenv("SUPABASE_DB_URL", "")
print(f"Configured SUPABASE_DB_URL: {db_url[:35]}...{db_url[-30:]}" if len(db_url) > 65 else f"Configured SUPABASE_DB_URL: {db_url}")

# Try the configured URL first
urls_to_try = [db_url]

# If the configured URL uses db.xxx.supabase.co, also try the pooler format
if "db." in db_url and ".supabase.co" in db_url:
    # Extract project ref from hostname like db.ssbfpccfznxmmkrntors.supabase.co
    import re
    match = re.search(r'@db\.([a-z]+)\.supabase\.co', db_url)
    if match:
        ref = match.group(1)
        # Try common pooler regions
        for region in ["ap-south-1", "us-east-1", "us-west-1", "eu-west-1", "eu-central-1"]:
            # Session mode (port 5432)
            pooler_url = db_url.replace(f"@db.{ref}.supabase.co:5432", f"@aws-0-{region}.pooler.supabase.com:5432")
            pooler_url = pooler_url.replace("postgres:", f"postgres.{ref}:")
            urls_to_try.append(pooler_url)
            # Transaction mode (port 6543)
            pooler_url_tx = pooler_url.replace(":5432/", ":6543/")
            urls_to_try.append(pooler_url_tx)

for i, url in enumerate(urls_to_try):
    safe_url = url[:35] + "..." + url[-30:] if len(url) > 65 else url
    print(f"\n--- Attempt {i+1}: {safe_url}")
    try:
        engine = create_engine(url, pool_pre_ping=True, connect_args={"connect_timeout": 10})
        with engine.connect() as conn:
            result = conn.execute(text("SELECT version()"))
            version = result.scalar()
            print(f"[SUCCESS] Connected! PostgreSQL version: {version}")
            print(f"\nWorking URL: {url}")
            sys.exit(0)
    except Exception as e:
        err_msg = str(e)
        if "resolve host" in err_msg or "getaddrinfo" in err_msg:
            print(f"[FAIL] DNS resolution failed")
        elif "password" in err_msg.lower() or "authentication" in err_msg.lower():
            print(f"[FAIL] Authentication error: {err_msg[:120]}")
        elif "timeout" in err_msg.lower():
            print(f"[FAIL] Connection timed out")
        else:
            print(f"[FAIL] {err_msg[:200]}")

print("\n[ERROR] All connection attempts failed.")
print("Please go to Supabase Dashboard -> Project Settings -> Database -> Connection string (URI)")
print("and paste the exact connection string into backend/.env as SUPABASE_DB_URL")
