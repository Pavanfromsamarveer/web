from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from pathlib import Path
from fastapi.responses import FileResponse

from app.database import get_db
from app.models import CareerApplication
from app.schemas_career import (
    CareerApplicationOut,
    CareerApplicationStatusUpdate,
)
from app.routes.admin import require_admin


router = APIRouter(
    prefix="/api/admin/careers",
    tags=["Admin Career Applications"],
)


@router.get(
    "/applications",
    response_model=list[CareerApplicationOut],
)
def get_applications(
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    applications = db.scalars(
        select(CareerApplication).order_by(
            CareerApplication.created_at.desc()
        )
    ).all()

    return [
        {
            "id": app.id,
            "job_id": app.job_id,
            "name": app.name,
            "phone": app.phone,
            "email": app.email,
            "department": app.department,
            "position": app.position,
            "location": app.location,
            "message": app.message,
            "status": app.status,
            "created_at": app.created_at,
            "resume_available": bool(app.resume_path),
        }
        for app in applications
    ]


@router.patch("/applications/{application_id}/status")
def update_application_status(
    application_id: int,
    payload: CareerApplicationStatusUpdate,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    application = db.get(CareerApplication, application_id)

    if not application:
        raise HTTPException(404, "Application not found.")

    application.status = payload.status

    db.commit()
    db.refresh(application)

    return {
        "message": "Application status updated.",
        "application_id": application.id,
        "status": application.status,
    }

@router.get("/applications/{application_id}/resume")
def download_application_resume(
    application_id: int,
    db: Session = Depends(get_db),
    admin=Depends(require_admin),
):
    application = db.get(CareerApplication, application_id)

    if not application:
        raise HTTPException(404, "Application not found.")

    if not application.resume_path:
        raise HTTPException(404, "No resume uploaded for this application.")

    resume_path = Path(application.resume_path).resolve()

    # Only allow files inside the private resume directory
    BASE_DIR = Path(__file__).resolve().parents[2]
    RESUME_DIR = (BASE_DIR / "private_uploads" / "resumes").resolve()

    if not resume_path.is_relative_to(RESUME_DIR):
        raise HTTPException(403, "Invalid resume file path.")

    if not resume_path.is_file():
        raise HTTPException(404, "Resume file not found.")

    extension = resume_path.suffix.lower()

    allowed_extensions = {".pdf", ".doc", ".docx"}

    if extension not in allowed_extensions:
        raise HTTPException(400, "Invalid resume file.")

    return FileResponse(
        path=resume_path,
        filename=f"candidate_{application.id}_resume{extension}",
        media_type="application/octet-stream",
    )