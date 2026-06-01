from __future__ import annotations

import sys
from pathlib import Path
from typing import Literal

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from data.athlete_profiles.profiles import list_profiles, save_profile
from services.pipeline import AthleteRecoveryPipeline
from utils.types import AthleteProfile, SimulationInput


class AnalyzeRequest(BaseModel):
    athlete_id: str = Field(default="athlete-a")
    sleep_hours: float = Field(default=7.5, ge=0, le=10)
    training_intensity: Literal["Low", "Medium", "High"] = "Medium"
    training_duration_minutes: int = Field(default=60, ge=0, le=120)
    recovery_days: int = Field(default=1, ge=0, le=3)


class AthleteProfileModel(BaseModel):
    athlete_id: str
    name: str
    resting_hr: float = Field(..., ge=30, le=120)
    baseline_hrv: float = Field(..., ge=10, le=200)
    target_sleep_hours: float = Field(..., ge=4, le=12)
    weight_kg: float = Field(..., ge=30, le=200)


app = FastAPI(
    title="AI Athlete Recovery API",
    description="FastAPI backend for recovery simulation, prediction, nutrition planning, and XAI.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pipeline = AthleteRecoveryPipeline()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/athletes")
def athletes() -> list[dict]:
    return [profile.__dict__ for profile in list_profiles()]


@app.post("/athletes")
def update_athlete(profile: AthleteProfileModel) -> dict:
    domain_profile = AthleteProfile(
        athlete_id=profile.athlete_id,
        name=profile.name,
        resting_hr=profile.resting_hr,
        baseline_hrv=profile.baseline_hrv,
        target_sleep_hours=profile.target_sleep_hours,
        weight_kg=profile.weight_kg,
    )
    save_profile(domain_profile)
    return {"status": "success", "profile": profile.dict()}


@app.post("/analyze")
def analyze(request: AnalyzeRequest) -> dict:
    inputs = SimulationInput(
        athlete_id=request.athlete_id,
        sleep_hours=request.sleep_hours,
        training_intensity=request.training_intensity,
        training_duration_minutes=request.training_duration_minutes,
        recovery_days=request.recovery_days,
    )
    return pipeline.run(inputs)

