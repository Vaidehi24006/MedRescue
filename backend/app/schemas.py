from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr


# ---------- Users ----------
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str  # "donor" | "recipient"
    organization: Optional[str] = None
    priority_tier: Optional[str] = None  # only for recipients
    latitude: float = 18.5204
    longitude: float = 73.8567


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: str
    organization: Optional[str] = None
    priority_tier: Optional[str] = None
    latitude: float
    longitude: float

    class Config:
        from_attributes = True


# ---------- Listings ----------
class ListingCreate(BaseModel):
    donor_id: int
    medicine_name: str
    quantity: int
    unit: str = "strips"
    expiry_date: date
    condition_notes: Optional[str] = None
    pickup_address: str
    latitude: float
    longitude: float


class ListingOut(BaseModel):
    id: int
    donor_id: int
    donor_name: Optional[str] = None
    medicine_name: str
    quantity: int
    unit: str
    expiry_date: date
    days_to_expiry: int
    condition_notes: Optional[str] = None
    pickup_address: str
    latitude: float
    longitude: float
    status: str
    match_score: Optional[float] = None

    class Config:
        from_attributes = True


# ---------- Claims ----------
class ClaimCreate(BaseModel):
    listing_id: int
    recipient_id: int
    quantity_needed: int = 1


class ClaimOut(BaseModel):
    id: int
    listing_id: int
    recipient_id: int
    quantity_needed: int
    match_score: Optional[float]
    status: str
    created_at: datetime
    medicine_name: Optional[str] = None
    pickup_address: Optional[str] = None

    class Config:
        from_attributes = True


# ---------- Stats ----------
class ImpactStats(BaseModel):
    total_listings: int
    total_claimed: int
    total_picked_up: int
    total_units_rescued: int
    active_donors: int
    active_recipients: int
