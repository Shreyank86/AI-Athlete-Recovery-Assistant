from __future__ import annotations

import random

from utils.types import AthleteProfile, PhysiologicalState, SimulationInput


INTENSITY_MULTIPLIER = {
    "Low": 0.55,
    "Medium": 1.0,
    "High": 1.55,
}


class PhysiologicalSimulator:
    """Converts demo controls into plausible wearable-style physiological signals."""

    def __init__(self, seed: int = 11) -> None:
        self.random = random.Random(seed)

    def simulate(self, profile: AthleteProfile, inputs: SimulationInput) -> PhysiologicalState:
        intensity_factor = INTENSITY_MULTIPLIER[inputs.training_intensity]
        sleep_deficit = max(0.0, profile.target_sleep_hours - inputs.sleep_hours)
        recovery_effect = min(inputs.recovery_days, 3) * 0.18
        duration_factor = inputs.training_duration_minutes / 60
        training_load = min(100.0, inputs.training_duration_minutes * intensity_factor * 0.85)

        hr = (
            profile.resting_hr
            + sleep_deficit * 3.2
            + intensity_factor * 8.5
            + duration_factor * 4.0
            - inputs.recovery_days * 2.5
            + self.random.uniform(-2.5, 2.5)
        )
        hrv = (
            profile.baseline_hrv
            - sleep_deficit * 4.5
            - training_load * 0.22
            + profile.baseline_hrv * recovery_effect
            + self.random.uniform(-3.0, 3.0)
        )
        heart_rate_trend = (
            intensity_factor * 3.2
            + duration_factor * 1.8
            + sleep_deficit * 0.9
            - inputs.recovery_days * 1.4
            + self.random.uniform(-0.8, 0.8)
        )

        activity_band = "Low"
        if training_load >= 68:
            activity_band = "High"
        elif training_load >= 30:
            activity_band = "Moderate"

        return PhysiologicalState(
            heart_rate=int(round(max(42, min(190, hr)))),
            heart_rate_trend=round(max(-8, min(16, heart_rate_trend)), 1),
            hrv=int(round(max(18, min(130, hrv)))),
            activity_load=int(round(training_load)),
            activity_load_band=activity_band,
            sleep_deficit_hours=round(sleep_deficit, 1),
            training_load=round(training_load, 1),
        )
