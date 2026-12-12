from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.event import EventResponse


class BookTicketsRequest(BaseModel):
    tickets: int = Field(..., ge=1)


class AddSeatsRequest(BaseModel):
    seats: int = Field(..., ge=1)


class BookingResponse(BaseModel):
    id: int
    user_id: int
    event_id: int
    tickets_count: int
    total_price: Decimal
    booked_at: datetime
    status: str
    event: EventResponse

    model_config = ConfigDict(from_attributes=True)
