import logging
import os
import re
import uuid
from datetime import date
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
)
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import CareerApplication, CareerJob
from app.schemas_career import CareerJobOut

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/careers",
    tags=["Public Careers"],
)

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------
BASE_DIR = Path(__file__).resolve().parents[2]

# In Docker, set RESUME_UPLOAD_DIR=/data/resumes and mount a named volume there.
RESUME_DIR = Path(
    os.getenv("RESUME_UPLOAD_DIR", str(BASE_DIR / "private_uploads" / "resumes"))
)
RESUME_DIR.mkdir(parents=True, exist_ok=True)

MAX_RESUME_BYTES = 5 * 1024 * 1024  # 5 MB
CHUNK_SIZE = 64 * 1024  # 64 KB

# Allowed extension -> expected file signature (magic bytes)
RESUME_SIGNATURES = {
    ".pdf": b"%PDF-",
    ".docx": b"PK\x03\x04",  # DOCX is a ZIP container
    ".doc": b"\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1",  # legacy OLE2 format
}

MAX_NAME_LEN = 100
MAX_MESSAGE_LEN = 2000
MAX_SHORT_FIELD_LEN = 100  # department / position / location (match DB columns)

EMAIL_PATTERN = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")  # name@domain.tld
MAX_EMAIL_LEN = 254
MAX_PHONE_LEN = 20


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def normalize_email(raw: str) -> str:
    """Email is the required contact field; it only needs a name@domain.tld shape."""
    email = raw.strip().lower()

    if len(email) > MAX_EMAIL_LEN or not EMAIL_PATTERN.fullmatch(email):
        raise HTTPException(400, "Please enter a valid email.")

    return email


def clean_optional(value: str | None, max_len: int) -> str | None:
    if value is None:
        return None
    value = value.strip()[:max_len]
    return value or None


async def save_resume(resume: UploadFile) -> str:
    """
    Validates and stores the resume without loading the whole file into memory.
    Returns the saved file path. Removes the partial file on any failure.
    """
    extension = Path(resume.filename or "").suffix.lower()

    if extension not in RESUME_SIGNATURES:
        raise HTTPException(400, "Only PDF, DOC and DOCX files are allowed.")

    first_chunk = await resume.read(CHUNK_SIZE)

    if not first_chunk:
        raise HTTPException(400, "Uploaded resume is empty.")

    # Check real content, not just the extension
    if not first_chunk.startswith(RESUME_SIGNATURES[extension]):
        raise HTTPException(400, "Resume content does not match its file type.")

    file_path = RESUME_DIR / f"{uuid.uuid4().hex}{extension}"
    total_bytes = 0

    try:
        with open(file_path, "wb") as out:
            chunk = first_chunk

            while chunk:
                total_bytes += len(chunk)

                # Stop as soon as the limit is crossed
                if total_bytes > MAX_RESUME_BYTES:
                    raise HTTPException(400, "Resume size must be under 5 MB.")

                out.write(chunk)
                chunk = await resume.read(CHUNK_SIZE)

    except Exception:
        file_path.unlink(missing_ok=True)
        raise

    return str(file_path)


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@router.get("/jobs", response_model=list[CareerJobOut])
def get_public_jobs(db: Session = Depends(get_db)):
    today = date.today()

    statement = (
        select(CareerJob)
        .where(
            CareerJob.status == "active",
            (CareerJob.closing_date.is_(None)) | (CareerJob.closing_date >= today),
        )
        .order_by(CareerJob.created_at.desc())
    )

    return db.scalars(statement).all()


@router.post("/apply")
async def submit_application(
    name: str = Form(...),
    phone: str | None = Form(None),
    email: str = Form(...),
    job_id: int | None = Form(None),
    department: str | None = Form(None),
    position: str | None = Form(None),
    location: str | None = Form(None),
    message: str | None = Form(None),
    website: str | None = Form(None),
    resume: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    # Honeypot: bots fill every field. Pretend success, save nothing.
    if website:
        return {"message": "Application submitted successfully."}

    # Validate candidate details
    name = name.strip()
    if not 2 <= len(name) <= MAX_NAME_LEN:
        raise HTTPException(400, "Please enter a valid name.")

    email = normalize_email(email)
    phone = clean_optional(phone, MAX_PHONE_LEN)  # optional, no format check

    if message and len(message) > MAX_MESSAGE_LEN:
        raise HTTPException(
            400, f"Message must be under {MAX_MESSAGE_LEN} characters."
        )

    # Validate selected job, if provided
    if job_id is not None:
        selected_job = db.get(CareerJob, job_id)

        if not selected_job or selected_job.status != "active":
            raise HTTPException(404, "This job is no longer available.")

        if selected_job.closing_date and selected_job.closing_date < date.today():
            raise HTTPException(400, "Application deadline has passed.")

        position = selected_job.title
        department = selected_job.department
        location = selected_job.location
    else:
        department = clean_optional(department, MAX_SHORT_FIELD_LEN)
        position = clean_optional(position, MAX_SHORT_FIELD_LEN)
        location = clean_optional(location, MAX_SHORT_FIELD_LEN)

    # Resume: validated and streamed to disk only after everything else passes
    saved_resume_path = None

    if resume and resume.filename:
        try:
            saved_resume_path = await save_resume(resume)
        finally:
            await resume.close()

    # Save application in MySQL
    application = CareerApplication(
        job_id=job_id,
        name=name,
        phone=phone,
        email=email,
        department=department,
        position=position,
        location=location,
        message=message.strip() if message else None,
        resume_path=saved_resume_path,
        status="new",
    )

    try:
        db.add(application)
        db.commit()
        db.refresh(application)

    except Exception:
        db.rollback()
        logger.exception("Failed to save career application")

        if saved_resume_path:
            Path(saved_resume_path).unlink(missing_ok=True)

        raise HTTPException(500, "Unable to submit application.")

    return {
        "message": "Application submitted successfully.",
        "application_id": application.id,
    }