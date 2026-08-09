from datetime import date
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from .. import models, schemas, matching
from ..database import get_db

router = APIRouter(prefix="/api/listings", tags=["listings"])


def _to_out(listing: models.MedicineListing, score: Optional[float] = None) -> schemas.ListingOut:
    return schemas.ListingOut(
        id=listing.id,
        donor_id=listing.donor_id,
        donor_name=listing.donor.name if listing.donor else None,
        medicine_name=listing.medicine_name,
        quantity=listing.quantity,
        unit=listing.unit,
        expiry_date=listing.expiry_date,
        days_to_expiry=listing.days_to_expiry,
        condition_notes=listing.condition_notes,
        pickup_address=listing.pickup_address,
        latitude=listing.latitude,
        longitude=listing.longitude,
        status=listing.status.value if hasattr(listing.status, "value") else listing.status,
        match_score=score,
    )


@router.post("", response_model=schemas.ListingOut)
def create_listing(payload: schemas.ListingCreate, db: Session = Depends(get_db)):
    donor = db.query(models.User).filter(models.User.id == payload.donor_id).first()
    if not donor:
        raise HTTPException(status_code=404, detail="Donor not found")
    if payload.expiry_date < date.today():
        raise HTTPException(status_code=400, detail="Expiry date can't be in the past")

    listing = models.MedicineListing(**payload.model_dump())
    db.add(listing)
    db.commit()
    db.refresh(listing)
    return _to_out(listing)


@router.get("/mine/{donor_id}", response_model=List[schemas.ListingOut])
def my_listings(donor_id: int, db: Session = Depends(get_db)):
    listings = (
        db.query(models.MedicineListing)
        .filter(models.MedicineListing.donor_id == donor_id)
        .order_by(models.MedicineListing.created_at.desc())
        .all()
    )
    return [_to_out(l) for l in listings]


@router.get("/feed/{recipient_id}", response_model=List[schemas.ListingOut])
def ranked_feed(
    recipient_id: int,
    needed_qty: int = Query(default=1, ge=1),
    db: Session = Depends(get_db),
):
    """Returns available listings ranked by the matching engine for this recipient."""
    recipient = db.query(models.User).filter(models.User.id == recipient_id).first()
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    listings = (
        db.query(models.MedicineListing)
        .filter(models.MedicineListing.status == models.ListingStatus.available)
        .all()
    )
    ranked = matching.rank_listings_for_recipient(listings, recipient, needed_qty)
    return [_to_out(listing, score) for listing, score in ranked]


@router.get("/{listing_id}", response_model=schemas.ListingOut)
def get_listing(listing_id: int, db: Session = Depends(get_db)):
    listing = db.query(models.MedicineListing).filter(models.MedicineListing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return _to_out(listing)
