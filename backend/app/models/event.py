from sqlalchemy import Column, DateTime, Integer, Numeric, String, func

from app.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    event_code = Column(String(64), unique=True, index=True, nullable=False)
    name = Column(String(200), nullable=False)
    venue = Column(String(200), nullable=False)
    category = Column(String(64), index=True, nullable=False)
    date_and_time = Column(DateTime(timezone=True), index=True, nullable=False)
    ticket_price = Column(Numeric(10, 2), nullable=False)
    seats_available = Column(Integer, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
