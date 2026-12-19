from app.database import Base, engine
from app.models import CareerJob, CareerApplication

Base.metadata.create_all(
    bind=engine,
    tables=[
        CareerJob.__table__,
        CareerApplication.__table__,
    ],
)

print("Career tables created successfully!")