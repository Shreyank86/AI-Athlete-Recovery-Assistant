from __future__ import annotations

import json
from pathlib import Path
from utils.types import AthleteProfile

JSON_PATH = Path(__file__).parent / "profiles.json"

DEFAULT_PROFILES = [
    AthleteProfile(
        athlete_id="athlete-a",
        name="Athlete A",
        resting_hr=52.0,
        baseline_hrv=75.0,
        target_sleep_hours=8.0,
        weight_kg=70.0,
    ),
    AthleteProfile(
        athlete_id="athlete-b",
        name="Athlete B",
        resting_hr=65.0,
        baseline_hrv=60.0,
        target_sleep_hours=7.0,
        weight_kg=82.0,
    ),
    AthleteProfile(
        athlete_id="athlete-c",
        name="Athlete C",
        resting_hr=58.0,
        baseline_hrv=68.0,
        target_sleep_hours=8.0,
        weight_kg=75.0,
    ),
]


def load_profiles() -> dict[str, AthleteProfile]:
    if not JSON_PATH.exists():
        save_all_profiles(DEFAULT_PROFILES)
        return {p.athlete_id: p for p in DEFAULT_PROFILES}

    try:
        with open(JSON_PATH, "r", encoding="utf-8") as f:
            data = json.load(f)
            profiles = {}
            for item in data:
                profile = AthleteProfile(
                    athlete_id=item["athlete_id"],
                    name=item["name"],
                    resting_hr=float(item["resting_hr"]),
                    baseline_hrv=float(item["baseline_hrv"]),
                    target_sleep_hours=float(item["target_sleep_hours"]),
                    weight_kg=float(item["weight_kg"]),
                )
                profiles[profile.athlete_id] = profile
            return profiles
    except Exception:
        # Fallback in case of corruption
        return {p.athlete_id: p for p in DEFAULT_PROFILES}


def save_all_profiles(profiles: list[AthleteProfile]) -> None:
    data = []
    for p in profiles:
        data.append({
            "athlete_id": p.athlete_id,
            "name": p.name,
            "resting_hr": p.resting_hr,
            "baseline_hrv": p.baseline_hrv,
            "target_sleep_hours": p.target_sleep_hours,
            "weight_kg": p.weight_kg,
        })
    with open(JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def list_profiles() -> list[AthleteProfile]:
    return list(load_profiles().values())


def get_profile(athlete_id: str) -> AthleteProfile:
    profiles = load_profiles()
    return profiles.get(athlete_id, DEFAULT_PROFILES[0])


def save_profile(profile: AthleteProfile) -> None:
    profiles = load_profiles()
    profiles[profile.athlete_id] = profile
    save_all_profiles(list(profiles.values()))

