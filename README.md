# MedRescue — Expiring Medicine Redistribution Network

MedRescue connects surplus, soon-to-expire medicine from pharmacies, hospitals
and individuals with NGOs, free clinics and old-age homes that need it —
ranked by a weighted matching engine instead of first-come-first-claim.

## Problem

Pharmacies and hospitals routinely discard medicine that's still safe to use
but nearing expiry, while NGOs and low-income patients can't access basic
medication. There's no organized channel between the two.

## How matching works

Every listing is scored per-recipient on four weighted factors:

| Factor | Weight | What it captures |
|---|---|---|
| Urgency | 35% | Days left before the medicine expires |
| Proximity | 30% | Distance between recipient and pickup point |
| Quantity fit | 15% | How well the listed quantity matches what's needed |
| Priority tier | 20% | Free clinics / old-age homes rank above general requests |

See `backend/app/matching.py` for the scoring implementation.

## Tech stack

- **Backend:** FastAPI + SQLAlchemy 2.0 + SQLite (swap `DATABASE_URL` in
  `backend/app/database.py` for Postgres in production)
- **Frontend:** Next.js 14 (App Router) + hand-written CSS design system
  (no Tailwind — see `frontend/app/globals.css` for design tokens)
- **Matching:** plain Python weighted-scoring function, no ML dependency

## Running locally

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs available at `http://localhost:8000/docs`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. The frontend talks to `http://localhost:8000`
by default — override with a `.env.local` file:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Demo flow for judges

1. Register as a **donor** (e.g. a pharmacy) — post 2-3 medicine listings
   with different expiry dates.
2. Register as a **recipient** (e.g. a free clinic) in a separate browser
   tab / incognito window.
3. On the recipient dashboard, the **ranked feed** shows listings sorted by
   match score — notice medicines closer to expiry and closer in distance
   rank higher.
4. Claim a listing, then mark it **picked up** — watch the donor's dashboard
   and the landing page's impact stats update.

## Project structure

```
medrescue/
├── backend/
│   └── app/
│       ├── main.py         # FastAPI app + CORS
│       ├── database.py     # SQLAlchemy engine/session
│       ├── models.py       # User, MedicineListing, Claim
│       ├── schemas.py      # Pydantic request/response models
│       ├── matching.py     # Weighted matching engine
│       └── routers/        # auth, listings, claims, stats
└── frontend/
    ├── app/                # Next.js App Router pages
    ├── components/         # Navbar, BlisterCard (signature UI element)
    └── lib/api.js          # API client
```

## Notes

- Auth is intentionally simple (plaintext password match, no JWT/sessions)
  to keep the demo fast to build and run — swap in proper hashed-password +
  token auth before any real deployment.
- Donor/recipient coordinates are randomized near Pune on signup for demo
  purposes; wire up real geolocation or address geocoding for production.
