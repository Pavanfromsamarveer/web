
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    company: str | None = Field(default=None, max_length=150)
    phone: str = Field(min_length=10, max_length=25)
    email: EmailStr
    service: Literal[
        "Coal Mining",
        "Coal & Fly Ash Transportation",
        "Automotive Spare Parts",
        "Lubricants",
        "Tyres & Batteries",
        "Mining Equipment Services",
        "Fuel Supply",
        "Other",
    ]
    message: str = Field(min_length=10, max_length=3000)

    @field_validator("name", "message")
    @classmethod
    def reject_blank_text(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be blank")
        return value

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, value: str) -> str:
        value = value.strip()
        digits = "".join(char for char in value if char.isdigit())
        if not 10 <= len(digits) <= 15:
            raise ValueError("Enter a valid phone number")
        if any(not (char.isdigit() or char in "+ ()-") for char in value):
            raise ValueError("Invalid phone number characters")
        return value


class EnquiryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    company: str | None
    phone: str
    email: EmailStr
    service: str
    message: str
    status: str
    created_at: datetime


class AdminLogin(BaseModel):
    username: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=200)


class AdminLoginOut(BaseModel):
    access_token: str
    token_type: str = "bearer"


class EnquiryStatusUpdate(BaseModel):
    status: Literal["new", "in_progress", "resolved"]
