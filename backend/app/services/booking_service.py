import uuid
from datetime import datetime, timezone
from decimal import Decimal

from fastapi import HTTPException, status
from sqlalchemy import desc, update
from sqlalchemy.orm import Session, joinedload

from app.models.booking import Booking
from app.models.event import Event
from app.models.user import User


def _ensure_aware_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def book_tickets(
    db: Session,
    user: User,
    event_id: int,
    tickets: int,
    payment_method: str = "demo_card",
) -> Booking:
    if tickets < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Tickets must be at least 1",
        )

    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

    now = datetime.now(timezone.utc)
    if _ensure_aware_utc(event.date_and_time) <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot book tickets for a past event",
        )

    # Atomic conditional update prevents overselling under concurrent requests
    result = db.execute(
        update(Event)
        .where(Event.id == event_id, Event.seats_available >= tickets)
        .values(seats_available=Event.seats_available - tickets)
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Not enough seats available",
        )

    total_price = Decimal(event.ticket_price) * tickets
    payment_ref = f"PAY-{uuid.uuid4().hex[:10].upper()}"
    booking = Booking(
        user_id=user.id,
        event_id=event_id,
        tickets_count=tickets,
        total_price=total_price,
        status="confirmed",
        payment_method=payment_method,
        payment_reference=payment_ref,
        payment_status="paid",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    db.refresh(event)
    return (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.id == booking.id)
        .first()
    )


def add_seats(db: Session, event_id: int, seats: int) -> Event:
    if seats < 1:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Seats to add must be at least 1",
        )

    result = db.execute(
        update(Event)
        .where(Event.id == event_id)
        .values(seats_available=Event.seats_available + seats)
    )
    if result.rowcount == 0:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")

    db.commit()
    return db.query(Event).filter(Event.id == event_id).first()


def get_user_bookings(db: Session, user: User) -> list[Booking]:
    return (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.user_id == user.id)
        .order_by(desc(Booking.booked_at))
        .all()
    )


def cancel_booking(db: Session, user: User, booking_id: int) -> Booking:
    booking = (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.id == booking_id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Booking not found")

    if booking.user_id != user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to cancel this booking",
        )

    if booking.status == "cancelled":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Booking is already cancelled",
        )

    now = datetime.now(timezone.utc)
    if _ensure_aware_utc(booking.event.date_and_time) <= now:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot cancel a booking after the event has started",
        )

    booking.status = "cancelled"
    db.execute(
        update(Event)
        .where(Event.id == booking.event_id)
        .values(seats_available=Event.seats_available + booking.tickets_count)
    )
    db.commit()
    db.refresh(booking)
    return (
        db.query(Booking)
        .options(joinedload(Booking.event))
        .filter(Booking.id == booking.id)
        .first()
    )
