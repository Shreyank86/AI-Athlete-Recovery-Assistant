from __future__ import annotations

from dataclasses import dataclass
from typing import Literal


ActivityMode = Literal["Idle", "Light Activity", "Intense Activity"]
TrainingIntensity = Literal["Low", "Medium", "High"]
ActivityLoadBand = Literal["Low", "Moderate", "High"]
NeedLevel = Literal["Low", "Moderate", "High"]
RecoveryBand = Literal["Excellent Recovery", "Good Recovery", "Recovery Needed", "High Fatigue"]


@dataclass(frozen=True)
class AthleteProfile:
    athlete_id: str
    name: str
    resting_hr: float
    baseline_hrv: float
    target_sleep_hours: float
    weight_kg: float


@dataclass(frozen=True)
class SimulationInput:
    athlete_id: str
    sleep_hours: float
    training_intensity: TrainingIntensity
    training_duration_minutes: int
    recovery_days: int


@dataclass(frozen=True)
class PhysiologicalState:
    heart_rate: int
    heart_rate_trend: float
    hrv: int
    activity_load: int
    activity_load_band: ActivityLoadBand
    sleep_deficit_hours: float
    training_load: float


@dataclass(frozen=True)
class RecoveryResult:
    score: int
    band: RecoveryBand
    penalties: dict[str, float]


@dataclass(frozen=True)
class RecoveryNeeds:
    muscle_recovery: NeedLevel
    glycogen_replenishment: NeedLevel
    hydration: NeedLevel
    energy_restoration: NeedLevel


@dataclass(frozen=True)
class NutritionTargets:
    protein_g: int
    carbohydrates_g: int
    water_l: float
    calories_kcal: int


@dataclass(frozen=True)
class FoodSuggestion:
    meal: str
    foods: list[str]
    protein_g: int
    carbohydrates_g: int
    calories_kcal: int
