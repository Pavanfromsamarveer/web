import logging

from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Enquiry
from app.schemas import EnquiryCreate
from app.services.whatsapp import send_enquiry_notification

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/enquiries",
    tags=["Public Enquiries"],
)


@router.post("/", status_code=status.HTTP_201_CREATED)
def create_enquiry(
    payload: EnquiryCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
):
    enquiry = Enquiry(
        name=payload.name,
        company=payload.company,
        phone=payload.phone,
        email=str(payload.email),
        service=payload.service,
        message=payload.message,
        status="new",
    )

    try:
        db.add(enquiry)
        db.commit()
        db.refresh(enquiry)

    except Exception:
        db.rollback()
        logger.exception("Failed to save website enquiry")

        raise HTTPException(
            status_code=500,
            detail="Unable to save your enquiry right now.",
        )

    # Send WhatsApp notification only after successful DB commit.
    
    background_tasks.add_task(send_enquiry_notification, {
      "name": enquiry.name,
      "company": enquiry.company,
      "phone": enquiry.phone,
      "email": enquiry.email,
      "service": enquiry.service,
      "message": enquiry.message,
    })
    return {
        "message": "Your enquiry has been submitted successfully.",
        "enquiry_id": enquiry.id,
    }
