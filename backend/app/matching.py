"""
MedRescue matching engine.

Ranks available medicine listings for a given recipient using a weighted
score across four factors:

  urgency        - how close the medicine is to expiry (rescue it before it's gone)
  proximity      - straight-line distance between recipient and pickup point
  quantity_fit   - how well the listed quantity matches what the recipient asked for
  priority_tier  - recipient's registered priority (free clinics/old-age homes first)

Same weighted-scoring pattern as SARTHI's referral engine, ported to a new domain.
"""
import math
from datetime import date
from typing import List

from . import models

# Weights sum to 1.0 - tune here without touching call sites
WEIGHT_URGENCY = 0.35
WEIGHT_PROXIMITY = 0.30
WEIGHT_QUANTITY_FIT = 0.15
WEIGHT_PRIORITY = 0.20

PRIORITY_SCORES = {
    models.PriorityTier.free_clinic.value: 1.0,
    models.PriorityTier.old_age_home.value: 0.9,
    models.PriorityTier.ngo.value: 0.75,
    models.PriorityTier.general.value: 0.5,
}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Great-circle distance between two points in kilometers."""
    R = 6371.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * R * math.asin(math.sqrt(a))


def urgency_score(days_to_expiry: int) -> float:
    """Closer to expiry -> higher urgency score (0 to 1). Expired items score 0."""
    if days_to_expiry < 0:
        return 0.0
    if days_to_expiry == 0:
        return 1.0
    # Decays smoothly: ~1.0 at 0 days, ~0.5 at 7 days, approaches 0 by 30 days
    return max(0.0, 1.0 - (days_to_expiry / 30.0))


def proximity_score(distance_km: float) -> float:
    """Closer -> higher score (0 to 1). Decays over a 25km catchment radius."""
    return max(0.0, 1.0 - (distance_km / 25.0))


def quantity_fit_score(available_qty: int, needed_qty: int) -> float:
    """1.0 when available exactly meets or slightly exceeds need, penalizes big shortfalls/excess."""
    if needed_qty <= 0:
        return 0.5
    ratio = available_qty / needed_qty
    if ratio < 1:
        return max(0.0, ratio)  # shortfall penalized directly
    # mild penalty for very large surplus vs a tiny request (less efficient match)
    return max(0.3, 1.0 - (ratio - 1) * 0.05)


def priority_score(priority_tier: str | None) -> float:
    return PRIORITY_SCORES.get(priority_tier, 0.5)


def score_listing(
    listing: models.MedicineListing,
    recipient: models.User,
    needed_qty: int = 1,
) -> float:
    distance = haversine_km(
        recipient.latitude, recipient.longitude, listing.latitude, listing.longitude
    )
    s_urgency = urgency_score(listing.days_to_expiry)
    s_proximity = proximity_score(distance)
    s_quantity = quantity_fit_score(listing.quantity, needed_qty)
    s_priority = priority_score(
        recipient.priority_tier.value if recipient.priority_tier else None
    )

    total = (
        WEIGHT_URGENCY * s_urgency
        + WEIGHT_PROXIMITY * s_proximity
        + WEIGHT_QUANTITY_FIT * s_quantity
        + WEIGHT_PRIORITY * s_priority
    )
    return round(total * 100, 1)  # 0-100 scale for display


def rank_listings_for_recipient(
    listings: List[models.MedicineListing],
    recipient: models.User,
    needed_qty: int = 1,
) -> List[tuple[models.MedicineListing, float]]:
    """Returns listings paired with match score, sorted best-first."""
    scored = [
        (listing, score_listing(listing, recipient, needed_qty))
        for listing in listings
        if listing.status == models.ListingStatus.available and listing.days_to_expiry >= 0
    ]
    scored.sort(key=lambda pair: pair[1], reverse=True)
    return scored
