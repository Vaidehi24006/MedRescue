"""
ORM models for MedRescue.

Roles:
- donor: pharmacy / hospital / individual listing surplus medicine
- recipient: verified NGO / clinic claiming medicine

Listing lifecycle: available -> claimed -> picked_up
"""
import enum
from datetime import datetime, date

from sqlalchemy import (
    Column, Integer, String, Float, Date, DateTime, ForeignKey, Enum, Text, Boolean
)
from sqlalchemy.orm import relationship

from .database import Base


class UserRole(str, enum.Enum):
    donor = "donor"
    recipient = "recipient"


class PriorityTier(str, enum.Enum):
    free_clinic = "free_clinic"
    ngo = "ngo"
    old_age_home = "old_age_home"
    general = "general"


class ListingStatus(str, enum.Enum):
    available = "available"
    claimed = "claimed"
    picked_up = "picked_up"
    expired = "expired"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password = Column(String, nullable=False)  # plaintext for hackathon demo only
    role = Column(Enum(UserRole), nullable=False)
    organization = Column(String, nullable=True)  # pharmacy/hospital/NGO name
    priority_tier = Column(Enum(PriorityTier), nullable=True)  # only for recipients
    latitude = Column(Float, nullable=False, default=18.5204)   # defaults to Pune
    longitude = Column(Float, nullable=False, default=73.8567)
    created_at = Column(DateTime, default=datetime.utcnow)

    listings = relationship("MedicineListing", back_populates="donor")
    claims = relationship("Claim", back_populates="recipient")


class MedicineListing(Base):
    __tablename__ = "medicine_listings"

    id = Column(Integer, primary_key=True, index=True)
    donor_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    medicine_name = Column(String, nullable=False)
    quantity = Column(Integer, nullable=False)
    unit = Column(String, default="strips")  # strips, bottles, boxes
    expiry_date = Column(Date, nullable=False)
    condition_notes = Column(Text, nullable=True)
    pickup_address = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)

    status = Column(Enum(ListingStatus), default=ListingStatus.available)
    created_at = Column(DateTime, default=datetime.utcnow)

    donor = relationship("User", back_populates="listings")
    claims = relationship("Claim", back_populates="listing")

    @property
    def days_to_expiry(self) -> int:
        return (self.expiry_date - date.today()).days


class Claim(Base):
    __tablename__ = "claims"

    id = Column(Integer, primary_key=True, index=True)
    listing_id = Column(Integer, ForeignKey("medicine_listings.id"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    quantity_needed = Column(Integer, nullable=False, default=1)
    match_score = Column(Float, nullable=True)
    status = Column(Enum(ListingStatus), default=ListingStatus.claimed)
    created_at = Column(DateTime, default=datetime.utcnow)
    picked_up_at = Column(DateTime, nullable=True)

    listing = relationship("MedicineListing", back_populates="claims")
    recipient = relationship("User", back_populates="claims")
