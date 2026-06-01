# AI-Powered Athlete Recovery & Nutrition Recommendation System

A premium, presentation-ready sports-tech decision support prototype. It features a robust Python/FastAPI backend forActivity Recognition, Physiology Simulation, and Explainable AI (XAI) mapping, coupled with a highly polished React dashboard supporting custom Dark Mode and SaaS Light Mode.

---

## 🌟 Key Features

* **Dual-Theme Design**: Toggle between a dark glassmorphism dashboard and an Apple/Whoop-inspired premium SaaS Light Mode dashboard.
* **Telemetry Simulator**: Converts athlete causes (sleep hours, training intensity, duration, recovery days) into wearable-style physiological metrics (HR, HRV, Heart Rate Trend, and Activity Load).
* **Athlete Profiles**: Seeded with default profiles and supports creating a completely new profile or editing baselines (resting HR, target sleep, baseline HRV, weight) dynamically from the UI.
* **Activity Recognition Classifier**: Heuristically categorizes the current state into `Idle`, `Light Activity`, or `Intense Activity`.
* **Athlete Recovery Score Engine**: Computes a transparent, baseline-aware recovery score (0–100) by applying penalty weights to sleep deficits, HRV drops, training loads, and elevated HR.
* **Physiology-to-Nutrition Bridge**: Translates fatigue and muscle metrics into quantified macronutrient goals (protein, carbs, water, calories) and detailed meal suggestions.
* **Explainable AI (XAI) Report**: Features a compile dashboard loader that compiles a natural language summary explaining primary fatigue drivers alongside detailed action recommendations.

---

## 🛠️ Technology Stack

### Backend
* **Core**: Python 3.12+
* **Framework**: FastAPI (Asynchronous REST API)
* **Server**: Uvicorn
* **Data Schema**: Pydantic / Python Dataclasses
* **Tests**: pytest

### Frontend
* **Core**: React 19 / Vite
* **Styling**: Vanilla CSS (Harmonious HSL palettes, CSS Variables, smooth transitions)
* **Assets**: SVG Gauge, custom vector graphics

---

## 📦 Installation & Setup

Follow these detailed steps to set up and run the project locally on your system.

### Prerequisites
Make sure you have the following installed:
* **Python** (version 3.10 or higher)
* **Node.js** (version 18 or higher) and **npm**
* **Git**

---

### 🐍 1. Backend Setup

Open a terminal or command prompt and run the following commands:

#### Step 1: Navigate to the Project Root
```bash
cd SPORTS_EL
```

#### Step 2: Create a Python Virtual Environment
It is highly recommended to use a virtual environment to isolate project packages.
* **Windows (PowerShell)**:
  ```powershell
  python -m venv .venv
  ```
* **macOS / Linux**:
  ```bash
  python3 -m venv .venv
  ```

#### Step 3: Activate the Virtual Environment
* **Windows (PowerShell)**:
  ```powershell
  .venv\Scripts\Activate.ps1
  ```
* **macOS / Linux**:
  ```bash
  source .venv/bin/activate
  ```
*(You will see `(.venv)` appear in your prompt indicating activation.)*

#### Step 4: Install Dependencies
Install all the required Python libraries using pip:
```bash
pip install -r requirements.txt
```

#### Step 5: Start the FastAPI Server
Launch the server on port `8000` with hot-reloading enabled:
```bash
uvicorn main.api:app --reload --port 8000
```
* The backend will now be running at: **`http://localhost:8000`**
* You can access the interactive API docs at: **`http://localhost:8000/docs`**

---

### ⚛️ 2. Frontend Setup

Open a **new** terminal window (keep the backend server running in the other window) and run the following:

#### Step 1: Navigate to the Dashboard Folder
```bash
cd SPORTS_EL/dashboard
```

#### Step 2: Install Node Modules
Download and install all the frontend packages:
```bash
npm install
```

#### Step 3: Start the Vite Development Server
Run the local dev server:
```bash
npm run dev
```
* The React dashboard will now be running at: **`http://localhost:5173`**
* Open your browser and navigate to `http://localhost:5173` to interact with the system.

---

## 🧪 Running Automated Tests

To ensure the calculation engines are healthy and the API endpoints are functioning correctly, you can run the test suite:

1. Make sure your Python virtual environment is activated.
2. In the project root folder, run:
```bash
pytest
```

---

## 📈 System Simulation Details

Here is how the simulation engines process athlete telemetry data under the hood:

1. **Wearable Simulation**: Uses resting heart rate and target sleep hours from the profile, offsets it against training duration and intensity, and adds uniform random noise to generate realistic HR and HRV values.
2. **Fatigue Penalty Engine**: Points are deducted from a maximum baseline of 94:
   * **Sleep Deficit**: -8.0 points per hour of missed sleep.
   * **Low HRV**: -0.82 points per percentage drop in HRV from baseline.
   * **High Training Load**: -0.22 points per load unit.
   * **Elevated HR**: -0.45 points per bpm above resting HR.
   * **Recovery Days Bonus**: +7 points per day off (max 3 days).
3. **Macro Allocation**:
   * **Protein**: Ranges from 1.45g to 1.75g per kg of weight depending on muscle load.
   * **Carbohydrates**: Ranges from 3.0g to 4.2g per kg depending on glycogen depletion.
   * **Water**: Base 2.0L + 1.8% of weight + activity load multipliers.
