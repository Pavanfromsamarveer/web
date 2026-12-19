
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import select

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

load_dotenv()

from app.database import Base, SessionLocal, engine
from app.models import AdminUser
from app.security import hash_password

username = os.getenv("ADMIN_USERNAME", "").strip()
password = os.getenv("ADMIN_INITIAL_PASSWORD", "")

if not username or len(password) < 12:
    raise SystemExit(
        "Set ADMIN_USERNAME and a unique ADMIN_INITIAL_PASSWORD "
        "(at least 12 characters) in .env"
    )

# Local development convenience only. Use Alembic migrations in production.
Base.metadata.create_all(bind=engine)

with SessionLocal() as db:
    existing = db.scalar(
        select(AdminUser).where(AdminUser.username == username)
    )

    if existing:
        print("Admin already exists. No changes made.")
    else:
        admin = AdminUser(
            username=username,
            password_hash=hash_password(password),
            is_active=1,
        )
        db.add(admin)
        db.commit()
        print(f"Admin account created for: {username}")
