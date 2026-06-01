from __future__ import annotations

from utils.types import ActivityMode, PhysiologicalState


class ActivityRecognizer:
    def predict(self, state: PhysiologicalState) -> ActivityMode:
        if state.activity_load >= 68 or state.heart_rate_trend >= 6 or state.heart_rate >= 88:
            return "Intense Activity"
        if state.activity_load >= 25 or state.heart_rate_trend >= 2.5:
            return "Light Activity"
        return "Idle"
