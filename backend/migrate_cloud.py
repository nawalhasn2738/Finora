import os
import sys

# Override env explicitly for local script test to bypass config scope
os.environ["DATABASE_URL"] = "postgresql://postgres.axxbkizebsgjwbvtjzby:u1tr4w1d3_f0r3h34d@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres"

try:
    from app.data.db import Base, engine
    # Import models so they are registered in Base
    from app.models import expense, user
    
    print("Connecting to Supabase PostgreSQL over Session port 5432...")
    Base.metadata.create_all(bind=engine)
    print("SUCCESS: Tables migrated to Supabase perfectly.")
except Exception as e:
    print(f"CRITICAL SQLALCHEMY ERROR: {e}")
