from __future__ import annotations

from utils.types import AthleteProfile, PhysiologicalState, RecoveryBand, RecoveryResult, SimulationInput


class RecoveryPredictionEngine:
    def predict(self, profile: AthleteProfile, inputs: SimulationInput, state: PhysiologicalState) -> RecoveryResult:
        hrv_drop_pct = max(0.0, ((profile.baseline_hrv - state.hrv) / profile.baseline_hrv) * 100)
        hr_elevation = max(0.0, state.heart_rate - profile.resting_hr)
        sleep_deficit = state.sleep_deficit_hours
        training_load = state.training_load

        penalties = {
            "Sleep Deficit": round(sleep_deficit * 8.0, 2),
            "Low HRV": round(hrv_drop_pct * 0.82, 2),
            "High Training Load": round(training_load * 0.22, 2),
            "Elevated HR": round(hr_elevation * 0.45, 2),
        }

        recovery_bonus = min(inputs.recovery_days, 3) * 7
        score = int(round(max(0, min(100, 94 - sum(penalties.values()) + recovery_bonus))))

        return RecoveryResult(score=score, band=self._band(score), penalties=penalties)

    @staticmethod
    def _band(score: int) -> RecoveryBand:
        if score >= 80:
            return "Excellent Recovery"
        if score >= 60:
            return "Good Recovery"
        if score >= 40:
            return "Recovery Needed"
        return "High Fatigue"
