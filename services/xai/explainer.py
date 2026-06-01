from __future__ import annotations

from utils.types import RecoveryResult


ACTION_GUIDES = {
    "Sleep Deficit": "Prioritize sleeping at least 8 hours tonight. Avoid screen time, blue light, or heavy meals 2 hours before bed. Consider a brief afternoon nap.",
    "Low HRV": "Focus on active recovery (gentle walking, stretching, yoga) and parasympathetic activities. Avoid high-intensity exercises today.",
    "High Training Load": "Schedule a complete rest day or a very light mobility session to allow muscle fibers to repair and prevent overuse injuries.",
    "Elevated HR": "Ensure proper hydration and electrolyte replacement. Practice diaphragmatic breathing or meditation, and limit caffeine/stimulants.",
}


class RecoveryExplainer:
    def explain(self, result: RecoveryResult) -> dict[str, str | list[dict[str, float | str]]]:
        # Filter and sort positive penalties
        active_penalties = [(k, v) for k, v in result.penalties.items() if v > 0]
        active_penalties.sort(key=lambda x: x[1], reverse=True)

        if not active_penalties:
            return {
                "summary": "Physiological indicators are fully optimized. Your recovery state is excellent and you are ready for high-intensity training.",
                "features": [
                    {
                        "feature": "Recovery Days",
                        "impact_pct": 100.0,
                        "detail": "Recovery inputs are supporting readiness.",
                        "action_guide": "Maintain your current balance of rest and training."
                    }
                ]
            }

        # Generate custom text summary
        top_feature, top_penalty = active_penalties[0]
        
        if top_feature == "Sleep Deficit":
            summary = f"Fatigue is primarily driven by Sleep Deficit (reducing your score by {top_penalty:.1f} points). Rest and prioritizing sleep tonight should be your top priority."
        elif top_feature == "Low HRV":
            summary = f"Low Heart Rate Variability (HRV) is the primary fatigue indicator (reducing your score by {top_penalty:.1f} points), indicating elevated autonomic stress. Keep physical intensity low."
        elif top_feature == "High Training Load":
            summary = f"Your recovery is constrained mainly by a High Training Load (reducing your score by {top_penalty:.1f} points). Complete rest or soft-tissue mobilization is highly recommended."
        else:  # Elevated HR
            summary = f"Elevated resting heart rate is the main driver of fatigue (reducing your score by {top_penalty:.1f} points), suggesting systemic strain or dehydration. Focus on hydration and rest."

        if len(active_penalties) > 1 and active_penalties[1][1] >= 4.0:
            second_feature, second_penalty = active_penalties[1]
            summary += f" Cumulative stress from {second_feature} is also contributing to overall fatigue."

        total = sum(result.penalties.values())
        if total <= 0:
            total = 1.0  # Safe fallback

        features_explanation = [
            {
                "feature": feature,
                "impact_pct": round((penalty / total) * 100, 1),
                "detail": f"{feature} reduced the recovery score by {penalty:.1f} points.",
                "action_guide": ACTION_GUIDES.get(feature, "Focus on rest and recuperation.")
            }
            for feature, penalty in sorted(result.penalties.items(), key=lambda item: item[1], reverse=True)
        ]

        return {
            "summary": summary,
            "features": features_explanation
        }

