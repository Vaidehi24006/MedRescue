from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .. import models, schemas, matching
from ..database import get_db

router = APIRouter(prefix="/api/claims", tags=["claims"])


def _to_out(claim: models.Claim) -> schemas.ClaimOut:
    return schemas.ClaimOut(
        id=claim.id,
        listing_id=claim.listing_id,
        recipient_id=claim.recipient_id,
        quantity_needed=claim.quantity_needed,
        match_score=claim.match_score,
        status=claim.status.value if hasattr(claim.status, "value") else claim.status,
        created_at=claim.created_at,
        medicine_name=claim.listing.medicine_name if claim.listing else None,
        pickup_address=claim.listing.pickup_address if claim.listing else None,
    )


@router.post("", response_model=schemas.ClaimOut)
def create_claim(payload: schemas.ClaimCreate, db: Session = Depends(get_db)):
    listing = db.query(models.MedicineListing).filter(
        models.MedicineListing.id == payload.listing_id
    ).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    if listing.status != models.ListingStatus.available:
        raise HTTPException(status_code=409, detail="This listing has already been claimed")

    recipient = db.query(models.User).filter(models.User.id == payload.recipient_id).first()
    if not recipient:
        raise HTTPException(status_code=404, detail="Recipient not found")

    score = matching.score_listing(listing, recipient, payload.quantity_needed)

    claim = models.Claim(
        listing_id=payload.listing_id,
        recipient_id=payload.recipient_id,
        quantity_needed=payload.quantity_needed,
        match_score=score,
        status=models.ListingStatus.claimed,
    )
    listing.status = models.ListingStatus.claimed

    db.add(claim)
    db.commit()
    db.refresh(claim)
    return _to_out(claim)


@router.post("/{claim_id}/pickup", response_model=schemas.ClaimOut)
def mark_picked_up(claim_id: int, db: Session = Depends(get_db)):
    claim = db.query(models.Claim).filter(models.Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    claim.status = models.ListingStatus.picked_up
    claim.picked_up_at = datetime.utcnow()
    claim.listing.status = models.ListingStatus.picked_up

    db.commit()
    db.refresh(claim)
    return _to_out(claim)


@router.get("/mine/{recipient_id}", response_model=List[schemas.ClaimOut])
def my_claims(recipient_id: int, db: Session = Depends(get_db)):
    claims = (
        db.query(models.Claim)
        .filter(models.Claim.recipient_id == recipient_id)
        .order_by(models.Claim.created_at.desc())
        .all()
    )
    return [_to_out(c) for c in claims]
