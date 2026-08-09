from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from .. import models, schemas
from ..database import get_db

router = APIRouter(prefix="/api/stats", tags=["stats"])


@router.get("", response_model=schemas.ImpactStats)
def impact_stats(db: Session = Depends(get_db)):
    total_listings = db.query(func.count(models.MedicineListing.id)).scalar() or 0
    total_claimed = (
        db.query(func.count(models.Claim.id))
        .filter(models.Claim.status.in_([models.ListingStatus.claimed, models.ListingStatus.picked_up]))
        .scalar()
        or 0
    )
    total_picked_up = (
        db.query(func.count(models.Claim.id))
        .filter(models.Claim.status == models.ListingStatus.picked_up)
        .scalar()
        or 0
    )
    total_units_rescued = (
        db.query(func.coalesce(func.sum(models.MedicineListing.quantity), 0))
        .filter(models.MedicineListing.status == models.ListingStatus.picked_up)
        .scalar()
        or 0
    )
    active_donors = (
        db.query(func.count(func.distinct(models.User.id)))
        .filter(models.User.role == models.UserRole.donor)
        .scalar()
        or 0
    )
    active_recipients = (
        db.query(func.count(func.distinct(models.User.id)))
        .filter(models.User.role == models.UserRole.recipient)
        .scalar()
        or 0
    )

    return schemas.ImpactStats(
        total_listings=total_listings,
        total_claimed=total_claimed,
        total_picked_up=total_picked_up,
        total_units_rescued=total_units_rescued,
        active_donors=active_donors,
        active_recipients=active_recipients,
    )
