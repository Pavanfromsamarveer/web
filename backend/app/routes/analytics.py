
from fastapi import Query, APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session
from datetime import date, timedelta
from app.database import get_db
from app.routes.admin import require_admin


router = APIRouter(
    prefix="/api/analytics",
    tags=["Website Analytics"],
)


class PageViewCreate(BaseModel):
    visitor_id: str = Field(min_length=1, max_length=64)
    page_path: str = Field(min_length=1, max_length=255)
    referrer_source: str | None = Field(default=None, max_length=500)


@router.post("/page-view")
def record_page_view(
    payload: PageViewCreate,
    db: Session = Depends(get_db),
):
    # Accept local website paths only, not arbitrary URLs.
    if not payload.page_path.startswith("/") or payload.page_path.startswith("//"):
        raise HTTPException(
            status_code=400,
            detail="Invalid page path",
        )

    try:
        db.execute(
            text("""
                INSERT INTO website_page_views
                    (visitor_id, page_path, referrer_source)
                VALUES
                    (:visitor_id, :page_path, :referrer_source)
            """),
            {
                "visitor_id": payload.visitor_id,
                "page_path": payload.page_path,
                "referrer_source": payload.referrer_source,
            },
        )
        db.commit()

        return {"message": "Page view recorded"}

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to record page view",
        )




@router.get("/summary")
def analytics_summary(
    days: int = Query(default=7, ge=1, le=90),
    admin=Depends(require_admin),
    db: Session = Depends(get_db),
):
    today = date.today()
    start_date = today - timedelta(days=days - 1)

    total_views = db.execute(
        text("""
            SELECT COUNT(*)
            FROM website_page_views
        """)
    ).scalar_one()

    unique_visitors = db.execute(
        text("""
            SELECT COUNT(DISTINCT visitor_id)
            FROM website_page_views
        """)
    ).scalar_one()

    today_views = db.execute(
        text("""
            SELECT COUNT(*)
            FROM website_page_views
            WHERE viewed_at >= CURDATE()
              AND viewed_at < CURDATE() + INTERVAL 1 DAY
        """)
    ).scalar_one()

    daily_result = db.execute(
        text("""
            SELECT DATE(viewed_at) AS view_date, COUNT(*) AS views
            FROM website_page_views
            WHERE viewed_at >= :start_date
              AND viewed_at < :end_date
            GROUP BY DATE(viewed_at)
            ORDER BY view_date
        """),
        {
            "start_date": start_date,
            "end_date": today + timedelta(days=1),
        },
    ).mappings().all()

    popular_pages = db.execute(
        text("""
            SELECT page_path, COUNT(*) AS views
            FROM website_page_views
            WHERE viewed_at >= :start_date
              AND viewed_at < :end_date
            GROUP BY page_path
            ORDER BY views DESC
            LIMIT 10
        """),
        {
            "start_date": start_date,
            "end_date": today + timedelta(days=1),
        },
    ).mappings().all()

    return {
        "total_views": total_views,
        "unique_visitors": unique_visitors,
        "today_views": today_views,
        "period_days": days,
        "daily_views": [
            {
                "date": str(row["view_date"]),
                "views": row["views"],
            }
            for row in daily_result
        ],
        "popular_pages": [
            {
                "page_path": row["page_path"],
                "views": row["views"],
            }
            for row in popular_pages
        ],
    }
