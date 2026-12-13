from sqlalchemy import Column, DateTime, ForeignKey, Integer, Numeric, String, func
from sqlalchemy.orm import relationship

from app.database import Base


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    event_id = Column(Integer, ForeignKey("events.id", ondelete="CASCADE"), nullable=False, index=True)
    tickets_count = Column(Integer, nullable=False)
    total_price = Column(Numeric(10, 2), nullable=False)
    booked_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    status = Column(String(20), nullable=False, default="confirmed")
    payment_method = Column(String(32), nullable=False, default="demo_card")
    payment_reference = Column(String(64), nullable=True)
    payment_status = Column(String(20), nullable=False, default="paid")

    event = relationship("Event")
    user = relationship("User")
