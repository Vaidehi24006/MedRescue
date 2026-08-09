from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import models
from .database import engine
from .routers import auth, listings, claims, stats

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MedRescue API",
    description="Expiring medicine redistribution network - connects surplus medicine with NGOs/clinics via a weighted priority-matching engine.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # relax for hackathon demo; restrict in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(listings.router)
app.include_router(claims.router)
app.include_router(stats.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "MedRescue API"}
