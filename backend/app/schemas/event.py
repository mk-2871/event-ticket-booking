from datetime import datetime
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel, ConfigDict, Field, field_validator


class EventCreateRequest(BaseModel):
    event_code: str = Field(..., min_length=2, max_length=64)
    name: str = Field(..., min_length=1, max_length=200)
    venue: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=64)
    date_and_time: datetime
    ticket_price: Decimal = Field(..., ge=0)
    seats_available: int = Field(..., ge=0)

    @field_validator("event_code", "name", "venue", "category")
    @classmethod
    def strip_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty")
        return cleaned


class EventUpdateRequest(BaseModel):
    event_code: Optional[str] = Field(default=None, min_length=2, max_length=64)
    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    venue: Optional[str] = Field(default=None, min_length=1, max_length=200)
    category: Optional[str] = Field(default=None, min_length=1, max_length=64)
    date_and_time: Optional[datetime] = None
    ticket_price: Optional[Decimal] = Field(default=None, ge=0)
    seats_available: Optional[int] = Field(default=None, ge=0)


class EventResponse(BaseModel):
    id: int
    event_code: str
    name: str
    venue: str
    category: str
    date_and_time: datetime
    ticket_price: Decimal
    seats_available: int

    model_config = ConfigDict(from_attributes=True)
