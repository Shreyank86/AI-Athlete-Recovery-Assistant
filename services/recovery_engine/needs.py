from __future__ import annotations

from utils.types import PhysiologicalState, RecoveryNeeds, RecoveryResult


class RecoveryNeedsAnalyzer:
    def analyze(self, recovery: RecoveryResult, state: PhysiologicalState) -> RecoveryNeeds:
        return RecoveryNeeds(
            muscle_recovery=self._level(state.training_load, 35, 68, invert=False),
            glycogen_replenishment=self._level(state.activity_load, 30, 65, invert=False),
            hydration=self._level(state.heart_rate_trend + state.activity_load / 18, 5, 8, invert=False),
            energy_restoration=self._level(100 - recovery.score + state.sleep_deficit_hours * 5, 32, 58, invert=False),
        )

    @staticmethod
    def _level(value: float, moderate: float, high: float, invert: bool = False) -> str:
        if invert:
            value = 100 - value
        if value >= high:
            return "High"
        if value >= moderate:
            return "Moderate"
        return "Low"
