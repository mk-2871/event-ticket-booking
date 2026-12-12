from datetime import datetime, timezone
from decimal import Decimal
from typing import Optional

from fastapi import HTTPException, status
from sqlalchemy import asc, desc
from sqlalchemy.orm import Session

from app.models.event import Event
from app.schemas.event import EventCreateRequest, EventUpdateRequest


def _ensure_aware_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def create_event(db: Session, payload: EventCreateRequest) -> Event:
    existing = db.query(Event).filter(Event.event_code == payload.event_code).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Event code '{payload.event_code}' already exists",
        )

    event = Event(
        event_code=payload.event_code,
        name=payload.name,
        venue=payload.venue,
        category=payload.category.lower(),
        date_and_time=_ensure_aware_utc(payload.date_and_time),
        ticket_price=payload.ticket_price,
        seats_available=payload.seats_available,
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event


def list_upcoming_events(
    db: Session,
    sort_by: str = "date_and_time",
    order: str = "asc",
    include_past: bool = False,
) -> list[Event]:
    query = db.query(Event)
    if not include_past:
        now = datetime.now(timezone.utc)
        query = query.filter(Event.date_and_time >= now)

    sort_column = {
        "date_and_time": Event.date_and_time,
        "ticket_price": Event.ticket_price,
        "name": Event.name,
        "seats_available": Event.seats_available,
    }.get(sort_by, Event.date_and_time)

    direction = desc if order.lower() == "desc" else asc
    return query.order_by(direction(sort_column)).all()


def search_events(
    db: Session,
    name: Optional[str] = None,
    venue: Optional[str] = None,
    category: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    min_price: Optional[Decimal] = None,
    max_price: Optional[Decimal] = None,
) -> list[Event]:
    query = db.query(Event)
    if name:
        query = query.filter(Event.name.ilike(f"%{name.strip()}%"))
    if venue:
        query = query.filter(Event.venue.ilike(f"%{venue.strip()}%"))
    if category:
        query = query.filter(Event.category.ilike(category.strip()))
    if start_date:
        query = query.filter(Event.date_and_time >= _ensure_aware_utc(start_date))
    if end_date:
        query = query.filter(Event.date_and_time <= _ensure_aware_utc(end_date))
    if min_price is not None:
        query = query.filter(Event.ticket_price >= min_price)
    if max_price is not None:
        query = query.filter(Event.ticket_price <= max_price)

    return query.order_by(asc(Event.date_and_time)).all()


def get_event_or_404(db: Session, event_id: int) -> Event:
    event = db.query(Event).filter(Event.id == event_id).first()
    if not event:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Event not found")
    return event


def update_event(db: Session, event_id: int, payload: EventUpdateRequest) -> Event:
    event = get_event_or_404(db, event_id)
    update_data = payload.model_dump(exclude_unset=True)

    if "event_code" in update_data and update_data["event_code"] != event.event_code:
        conflict = (
            db.query(Event)
            .filter(Event.event_code == update_data["event_code"], Event.id != event_id)
            .first()
        )
        if conflict:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Event code '{update_data['event_code']}' already exists",
            )

    if "category" in update_data and update_data["category"]:
        update_data["category"] = update_data["category"].lower()
    if "date_and_time" in update_data and update_data["date_and_time"]:
        update_data["date_and_time"] = _ensure_aware_utc(update_data["date_and_time"])

    for key, value in update_data.items():
        setattr(event, key, value)

    db.commit()
    db.refresh(event)
    return event


def delete_event(db: Session, event_id: int) -> None:
    event = get_event_or_404(db, event_id)
    db.delete(event)
    db.commit()
