from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models.user import User
from app.routers import auth, bookings, events
from app.security import hash_password


def seed_default_admin():
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == "admin@eventhub.local").first()
        if not admin:
            db.add(
                User(
                    email="admin@eventhub.local",
                    name="EventHub Admin",
                    hashed_password=hash_password("Admin@123"),
                    role="admin",
                )
            )
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_default_admin()
    yield


app = FastAPI(
    title="Event Ticket Booking System API",
    version="1.0.0",
    lifespan=lifespan,
)

origins = [origin.strip() for origin in settings.CORS_ORIGINS.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(bookings.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
