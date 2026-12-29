
import jwt
import uuid

from datetime import datetime, timedelta, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Request,
)
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select, delete, func
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import (
    AdminUser,
    AdminSession,
    AdminLoginAttempt,
    Enquiry,
)
from app.schemas import (
    AdminLogin,
    AdminLoginOut,
    EnquiryOut,
    EnquiryStatusUpdate,
)
from app.security import (
    JWT_ALGORITHM,
    JWT_SECRET_KEY,
    create_access_token,
    verify_password,
)

router = APIRouter(prefix="/api/admin", tags=["Admin"])
bearer = HTTPBearer()

MAX_LOGIN_ATTEMPTS = 5
LOCKOUT_MINUTES = 15

SESSION_IDLE_MINUTES = 30
SESSION_MAX_HOURS = 12


def utc_now():
    return datetime.now(timezone.utc).replace(tzinfo=None)


def unauthorized():
    return HTTPException(
        status_code=401,
        detail="Session invalid or expired. Please login again.",
        headers={"WWW-Authenticate": "Bearer"},
    )


def require_admin(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    db: Session = Depends(get_db),
) -> AdminUser:

    try:
        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )

        username = payload.get("sub")
        session_id = payload.get("jti")

        if not username or not session_id:
            raise ValueError("Missing token information")

    except (jwt.InvalidTokenError, ValueError):
        raise unauthorized()

    now = utc_now()

    admin = db.scalar(
        select(AdminUser).where(
            AdminUser.username == username,
            AdminUser.is_active == 1,
        )
    )

    if not admin:
        raise unauthorized()

    admin_session = db.scalar(
        select(AdminSession).where(
            AdminSession.session_id == session_id,
            AdminSession.admin_id == admin.id,
        )
    )

    if not admin_session:
        raise unauthorized()

    # Reject revoked sessions.
    if admin_session.revoked_at is not None:
        raise unauthorized()

    # Reject sessions exceeding maximum lifetime.
    if admin_session.expires_at <= now:
        admin_session.revoked_at = now
        db.commit()
        raise unauthorized()

    # Reject sessions inactive for 30 minutes.
    idle_limit = timedelta(minutes=SESSION_IDLE_MINUTES)

    if admin_session.last_activity_at + idle_limit <= now:
        admin_session.revoked_at = now
        db.commit()
        raise unauthorized()

    # Update last activity after successful validation.
    admin_session.last_activity_at = now
    db.commit()

    return admin


@router.post("/login", response_model=AdminLoginOut)
def admin_login(
    payload: AdminLogin,
    request: Request,
    db: Session = Depends(get_db),
):
    username = payload.username.strip()

    ip_address = (
        request.client.host
        if request.client
        else "unknown"
    )

    now = utc_now()
    cutoff = now - timedelta(minutes=LOCKOUT_MINUTES)

    # IP-based failed attempt count.
    attempts_count = db.scalar(
        select(func.count(AdminLoginAttempt.id)).where(
            AdminLoginAttempt.ip_address == ip_address,
            AdminLoginAttempt.attempted_at >= cutoff,
        )
    ) or 0

    if attempts_count >= MAX_LOGIN_ATTEMPTS:
        raise HTTPException(
            status_code=429,
            detail="Too many failed login attempts. Please try again later.",
            headers={"Retry-After": "900"},
        )

    admin = db.scalar(
        select(AdminUser).where(
            AdminUser.username == username
        )
    )

    if (
        not admin
        or admin.is_active != 1
        or not verify_password(
            payload.password,
            admin.password_hash,
        )
    ):
        db.add(
            AdminLoginAttempt(
                username=username,
                ip_address=ip_address,
                attempted_at=now,
            )
        )
        db.commit()

        recent_count = db.scalar(
            select(func.count(AdminLoginAttempt.id)).where(
                AdminLoginAttempt.ip_address == ip_address,
                AdminLoginAttempt.attempted_at >= cutoff,
            )
        ) or 0

        if recent_count >= MAX_LOGIN_ATTEMPTS:
            raise HTTPException(
                status_code=429,
                detail="Too many failed login attempts. Please try again later.",
                headers={"Retry-After": "900"},
            )

        raise HTTPException(
            status_code=401,
            detail="Invalid username or password",
        )

    # Clear failed attempts after successful login.
  #  db.execute(
     #   delete(AdminLoginAttempt).where(
    #        AdminLoginAttempt.ip_address == ip_address,
   #     )
   # )

    # Create a unique server-side session.
    session_id = uuid.uuid4().hex

    admin_session = AdminSession(
        session_id=session_id,
        admin_id=admin.id,
        created_at=now,
        last_activity_at=now,
        expires_at=now + timedelta(hours=SESSION_MAX_HOURS),
    )

    db.add(admin_session)
    db.commit()

    return {
        "access_token": create_access_token(
            admin.username,
            session_id,
        ),
        "token_type": "bearer",
    }


@router.post("/logout")
def admin_logout(
    credentials: HTTPAuthorizationCredentials = Depends(bearer),
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    try:
        payload = jwt.decode(
            credentials.credentials,
            JWT_SECRET_KEY,
            algorithms=[JWT_ALGORITHM],
        )
        session_id = payload.get("jti")

    except jwt.InvalidTokenError:
        raise unauthorized()

    admin_session = db.scalar(
        select(AdminSession).where(
            AdminSession.session_id == session_id,
            AdminSession.admin_id == admin.id,
        )
    )

    if not admin_session:
        raise unauthorized()

    admin_session.revoked_at = utc_now()
    db.commit()

    return {"message": "Logged out successfully"}

@router.post("/session/heartbeat")
def session_heartbeat(
    admin: AdminUser = Depends(require_admin),
):
    return {"message": "Session active"}


@router.get("/enquiries", response_model=list[EnquiryOut])
def list_enquiries(
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
    limit: int = 50,
    offset: int = 0,
):
    limit = max(1, min(limit, 100))
    offset = max(0, offset)

    statement = (
        select(Enquiry)
        .order_by(
            Enquiry.created_at.desc(),
            Enquiry.id.desc(),
        )
        .limit(limit)
        .offset(offset)
    )

    return db.scalars(statement).all()


@router.patch("/enquiries/{enquiry_id}/status")
def update_enquiry_status(
    enquiry_id: int,
    payload: EnquiryStatusUpdate,
    admin: AdminUser = Depends(require_admin),
    db: Session = Depends(get_db),
):
    enquiry = db.get(Enquiry, enquiry_id)

    if not enquiry:
        raise HTTPException(
            status_code=404,
            detail="Enquiry not found",
        )

    enquiry.status = payload.status
    db.commit()

    return {
        "message": "Enquiry status updated",
        "id": enquiry.id,
        "status": enquiry.status,
    }
