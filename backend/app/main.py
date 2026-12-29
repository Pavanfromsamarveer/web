
import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.admin import router as admin_router
from app.routes.enquiries import router as enquiries_router
from app.routes.analytics import router as analytics_router
from app.routes.career_admin import router as careers_admin_router
from app.routes.career_public  import router as careers_public_router
from app.routes.career_application_admin import router as career_applications_admin_router

load_dotenv()

is_production = os.getenv("ENVIRONMENT", "development").lower() == "production"

app = FastAPI(
    title="Samarveer Website API",
    docs_url=None if is_production else "/docs",
    redoc_url=None if is_production else "/redoc",
    openapi_url=None if is_production else "/openapi.json",
)

allowed_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "https://www.samarveerautoandlubes.com,http://localhost:3000,http://localhost:8000",
    ).split(",")
    if origin.strip()
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(enquiries_router)
app.include_router(admin_router)
app.include_router(analytics_router)
app.include_router(careers_admin_router)
app.include_router(careers_public_router)
app.include_router(career_applications_admin_router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
