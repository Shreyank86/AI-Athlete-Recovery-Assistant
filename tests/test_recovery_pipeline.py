from services.pipeline import AthleteRecoveryPipeline
from utils.types import SimulationInput


def test_recovery_pipeline_produces_explainable_recommendations() -> None:
    result = AthleteRecoveryPipeline().run(
        SimulationInput(
            athlete_id="athlete-b",
            sleep_hours=4.5,
            training_intensity="High",
            training_duration_minutes=100,
            recovery_days=0,
        )
    )

    assert 0 <= result["recovery"]["score"] <= 100
    assert result["activityMode"] in {"Idle", "Light Activity", "Intense Activity"}
    assert result["nutritionTargets"]["protein_g"] > 0
    assert result["foodSuggestions"]
    assert "summary" in result["explanation"]
    assert "features" in result["explanation"]
    assert "feature" in result["explanation"]["features"][0]
    assert "action_guide" in result["explanation"]["features"][0]

