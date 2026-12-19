
from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


JobStatus = Literal["draft", "active", "expired", "closed"]


class CareerJobCreate(BaseModel):
    title: str = Field(min_length=3, max_length=150)
    department: str = Field(min_length=2, max_length=100)
    location: str = Field(min_length=2, max_length=150)

    employment_type: str = Field(default="Full-time", max_length=50)
    salary_range: str | None = Field(default=None, max_length=100)

    description: str = Field(min_length=10)
    requirements: str | None = None

    status: JobStatus = "draft"
    closing_date: date | None = None


class CareerJobUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=150)
    department: str | None = Field(default=None, max_length=100)
    location: str | None = Field(default=None, max_length=150)

    employment_type: str | None = Field(default=None, max_length=50)
    salary_range: str | None = Field(default=None, max_length=100)

    description: str | None = Field(default=None, min_length=10)
    requirements: str | None = None

    status: JobStatus | None = None
    closing_date: date | None = None


class CareerJobOut(BaseModel):
    id: int
    title: str
    department: str
    location: str
    employment_type: str
    salary_range: str | None
    description: str
    requirements: str | None
    status: str
    closing_date: date | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


ApplicationStatus = Literal[
    "new",
    "reviewing",
    "shortlisted",
    "rejected",
    "hired",
]


class CareerApplicationOut(BaseModel):
    id: int
    job_id: int | None
    name: str
    phone: str
    email: str
    department: str | None
    position: str | None
    location: str | None
    message: str | None
    status: str
    created_at: datetime
    resume_available: bool

    model_config = ConfigDict(from_attributes=True)


class CareerApplicationStatusUpdate(BaseModel):
    status: ApplicationStatus
