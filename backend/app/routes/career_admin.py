from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AdminUser, CareerJob
from app.routes.admin import require_admin
from app.schemas_career import (
    CareerJobCreate,
    CareerJobUpdate,
    CareerJobOut,
)

router = APIRouter(
    prefix="/api/admin/careers",
    tags=["Admin Careers"],
)


def get_effective_status(job: CareerJob) -> str:
    if (
        job.status == "active"
        and job.closing_date
        and job.closing_date < date.today()
    ):
        return "expired"

    return job.status


@router.get("/jobs", response_model=list[CareerJobOut])
def get_all_jobs(
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    jobs = db.scalars(
        select(CareerJob).order_by(CareerJob.created_at.desc())
    ).all()

    for job in jobs:
        if (
            job.status == "active"
            and job.closing_date
            and job.closing_date < date.today()
        ):
            job.status = "expired"

    return jobs


@router.post("/jobs", response_model=CareerJobOut, status_code=201)
def create_job(
    payload: CareerJobCreate,
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if payload.closing_date and payload.closing_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Closing date cannot be in the past.",
        )

    job = CareerJob(**payload.model_dump())

    db.add(job)
    db.commit()
    db.refresh(job)

    return job


@router.patch("/jobs/{job_id}", response_model=CareerJobOut)
def update_job(
    job_id: int,
    payload: CareerJobUpdate,
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    job = db.get(CareerJob, job_id)

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    updates = payload.model_dump(exclude_unset=True)

    new_closing_date = updates.get("closing_date", job.closing_date)
    if new_closing_date and new_closing_date < date.today():
        raise HTTPException(
            status_code=400,
            detail="Closing date cannot be in the past.",
        )

    for field, value in updates.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)

    return job


@router.patch("/jobs/{job_id}/status", response_model=CareerJobOut)
def update_job_status(
    job_id: int,
    status: str,
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    allowed_statuses = {"draft", "active", "expired", "closed"}

    if status not in allowed_statuses:
        raise HTTPException(status_code=400, detail="Invalid job status")

    job = db.get(CareerJob, job_id)

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    if status == "active":
        if job.closing_date and job.closing_date < date.today():
            raise HTTPException(
                status_code=400,
                detail="Cannot activate a job with a past closing date.",
            )

    job.status = status

    db.commit()
    db.refresh(job)

    return job