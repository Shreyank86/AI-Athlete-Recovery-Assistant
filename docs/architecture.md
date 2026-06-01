# Architecture

The system follows the requested cause-to-dashboard pipeline:

```text
Athlete Profile + User Inputs
Physiological Simulator
Generated Sensor Data
Activity Recognition Module
Recovery Prediction Engine
Recovery Needs Analyzer
Nutrition Planning Engine
Explainability Layer
Interactive Dashboard
```

## Modules

- `data.athlete_profiles`: Stores predefined athlete baselines for demo switching.
- `services.simulator`: Converts sleep and training controls into HR, HRV, HR trend, and activity load.
- `models.activity`: Classifies current activity mode.
- `models.recovery`: Produces an interpretable 0-100 recovery score.
- `services.recovery_engine`: Converts physiology into recovery needs.
- `services.nutrition_engine`: Produces macro, hydration, calorie, and food suggestions.
- `services.xai`: Converts scoring penalties into feature contribution percentages.
- `main.api`: FastAPI backend exposing `/athletes`, `/analyze`, and `/health`.
- `dashboard`: React + Vite frontend dashboard.

The prototype intentionally favors interpretability over model complexity. The recovery prediction engine behaves like a transparent lightweight model where each physiological factor has a measurable contribution.
