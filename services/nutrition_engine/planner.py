from __future__ import annotations

from utils.types import AthleteProfile, FoodSuggestion, NutritionTargets, RecoveryNeeds, RecoveryResult


NEED_BOOST = {
    "Low": 0.0,
    "Moderate": 0.15,
    "High": 0.3,
}


class NutritionPlanningEngine:
    def targets(self, profile: AthleteProfile, recovery: RecoveryResult, needs: RecoveryNeeds) -> NutritionTargets:
        fatigue_factor = (100 - recovery.score) / 100
        protein_per_kg = 1.45 + NEED_BOOST[needs.muscle_recovery]
        carb_per_kg = 3.0 + NEED_BOOST[needs.glycogen_replenishment] * 4.0 + fatigue_factor * 1.2
        water_l = 2.0 + profile.weight_kg * 0.018 + NEED_BOOST[needs.hydration] * 1.4

        protein = int(round(profile.weight_kg * protein_per_kg))
        carbs = int(round(profile.weight_kg * carb_per_kg))
        calories = int(round((protein * 4 + carbs * 4) * 1.45))

        return NutritionTargets(
            protein_g=protein,
            carbohydrates_g=carbs,
            water_l=round(water_l, 1),
            calories_kcal=calories,
        )


class FoodRecommendationEngine:
    def suggest(self, targets: NutritionTargets, needs: RecoveryNeeds) -> list[FoodSuggestion]:
        if needs.glycogen_replenishment == "High":
            breakfast = ["Oats", "Banana", "Greek yogurt", "Honey"]
            lunch = ["Rice", "Chicken", "Vegetables", "Curd"]
        else:
            breakfast = ["Eggs", "Whole grain toast", "Fruit", "Yogurt"]
            lunch = ["Quinoa", "Paneer or chicken", "Vegetables", "Lentils"]

        snack = ["Coconut water", "Fruit", "Peanut butter toast"]
        if needs.muscle_recovery == "High":
            snack = ["Greek yogurt", "Fruit", "Nuts", "Milk"]

        return [
            self._meal("Breakfast", breakfast, 0.28, targets),
            self._meal("Lunch", lunch, 0.42, targets),
            self._meal("Recovery Snack", snack, 0.18, targets),
        ]

    @staticmethod
    def _meal(meal: str, foods: list[str], ratio: float, targets: NutritionTargets) -> FoodSuggestion:
        return FoodSuggestion(
            meal=meal,
            foods=foods,
            protein_g=int(round(targets.protein_g * ratio)),
            carbohydrates_g=int(round(targets.carbohydrates_g * ratio)),
            calories_kcal=int(round(targets.calories_kcal * ratio)),
        )
