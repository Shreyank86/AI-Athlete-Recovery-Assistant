from __future__ import annotations

from dataclasses import asdict

from data.athlete_profiles.profiles import get_profile
from models.activity.classifier import ActivityRecognizer
from models.recovery.engine import RecoveryPredictionEngine
from services.nutrition_engine.planner import FoodRecommendationEngine, NutritionPlanningEngine
from services.recovery_engine.needs import RecoveryNeedsAnalyzer
from services.simulator.physiology import PhysiologicalSimulator
from services.xai.explainer import RecoveryExplainer
from utils.types import SimulationInput


class AthleteRecoveryPipeline:
    def __init__(self) -> None:
        self.simulator = PhysiologicalSimulator()
        self.activity = ActivityRecognizer()
        self.recovery = RecoveryPredictionEngine()
        self.needs = RecoveryNeedsAnalyzer()
        self.nutrition = NutritionPlanningEngine()
        self.foods = FoodRecommendationEngine()
        self.explainer = RecoveryExplainer()

    def run(self, inputs: SimulationInput) -> dict:
        profile = get_profile(inputs.athlete_id)
        state = self.simulator.simulate(profile, inputs)
        activity_mode = self.activity.predict(state)
        recovery = self.recovery.predict(profile, inputs, state)
        needs = self.needs.analyze(recovery, state)
        targets = self.nutrition.targets(profile, recovery, needs)
        foods = self.foods.suggest(targets, needs)
        explanation = self.explainer.explain(recovery)

        return {
            "athlete": asdict(profile),
            "inputs": asdict(inputs),
            "physiology": asdict(state),
            "activityMode": activity_mode,
            "recovery": asdict(recovery),
            "needs": asdict(needs),
            "nutritionTargets": asdict(targets),
            "foodSuggestions": [asdict(food) for food in foods],
            "explanation": explanation,
        }
