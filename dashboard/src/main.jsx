import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { analyzeRecovery, fetchAthletes } from "./api";
import {
  ControlPanel,
  ExplainPanel,
  NeedsPanel,
  NutritionPanel,
  PhysiologyPanel,
  RecoveryPanel,
} from "./components/Panels";
import "./styles.css";

const defaultInputs = {
  athlete_id: "athlete-a",
  sleep_hours: 7.5,
  training_intensity: "Medium",
  training_duration_minutes: 60,
  recovery_days: 1,
};

function App() {
  const [athletes, setAthletes] = useState([]);
  const [inputs, setInputs] = useState(defaultInputs);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [theme, setTheme] = useState("dark");

  // XAI Diagnostic report generation states
  const [isXaiGenerating, setIsXaiGenerating] = useState(false);
  const [isXaiGenerated, setIsXaiGenerated] = useState(false);

  const refreshAthletes = (selectId = null) => {
    fetchAthletes()
      .then((data) => {
        setAthletes(data);
        if (selectId) {
          setInputs((prev) => ({ ...prev, athlete_id: selectId }));
        }
      })
      .catch(() => setError("Could not load athlete profiles from FastAPI."));
  };

  useEffect(() => {
    refreshAthletes();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    analyzeRecovery(inputs, controller.signal)
      .then((data) => {
        setAnalysis(data);
        setError("");
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError("FastAPI backend is not responding. Start it on port 8000.");
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [inputs]);

  useEffect(() => {
    // Reset XAI report generation on parameter change
    setIsXaiGenerated(false);
    setIsXaiGenerating(false);
  }, [inputs]);

  useEffect(() => {
    // Bind active theme class to root element
    document.documentElement.className = `theme-${theme}`;
  }, [theme]);

  const handleGenerateXai = () => {
    setIsXaiGenerating(true);
    setTimeout(() => {
      setIsXaiGenerating(false);
      setIsXaiGenerated(true);
    }, 800);
  };

  const handleResetXai = () => {
    setIsXaiGenerated(false);
  };

  const score = analysis?.recovery?.score ?? 0;
  const scoreTone = useMemo(() => getScoreTone(score, theme), [score, theme]);

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">AI Sports Analytics Prototype</p>
          <h1>AI Athlete Recovery Assistant</h1>
          <p className="hero-copy">
            Change sleep and training causes, then watch the backend simulate physiology, recovery needs,
            nutrition targets, food suggestions, and explainable AI drivers.
          </p>
        </div>
        <div className="hero-badges">
          <button 
            type="button"
            className="theme-toggle-btn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
          </button>
          <div className={`live-badge ${loading ? "pulse" : ""}`}>{loading ? "Analyzing" : "Live Analysis"}</div>
        </div>
      </section>

      {error && <div className="error-banner">{error}</div>}

      <div className="tab-navigation">
        <button 
          type="button"
          className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          📊 Performance Overview
        </button>
        <button 
          type="button"
          className={`tab-btn ${activeTab === "xai" ? "active" : ""}`}
          onClick={() => setActiveTab("xai")}
        >
          🧠 Report
        </button>
      </div>

      <section className={`dashboard-grid ${activeTab}-active`}>
        <ControlPanel 
          athletes={athletes} 
          inputs={inputs} 
          setInputs={setInputs} 
          onRefreshAthletes={refreshAthletes} 
        />
        
        {activeTab === "overview" ? (
          <>
            <RecoveryPanel score={score} band={analysis?.recovery?.band} tone={scoreTone} />
            <PhysiologyPanel data={analysis?.physiology} activityMode={analysis?.activityMode} />
            <NeedsPanel needs={analysis?.needs} />
            <NutritionPanel targets={analysis?.nutritionTargets} foods={analysis?.foodSuggestions ?? []} />
          </>
        ) : (
          <ExplainPanel 
            explanation={analysis?.explanation}
            isXaiGenerating={isXaiGenerating}
            isXaiGenerated={isXaiGenerated}
            onGenerate={handleGenerateXai}
            onReset={handleResetXai}
            theme={theme}
          />
        )}
      </section>
    </main>
  );
}

function getScoreTone(score, theme) {
  if (theme === "dark") {
    if (score >= 80) return "#28e09a";
    if (score >= 60) return "#16d9f7";
    if (score >= 40) return "#ffb84d";
    return "#ff5b6e";
  } else {
    if (score >= 80) return "#22C55E";
    if (score >= 60) return "#3B82F6";
    if (score >= 40) return "#F59E0B";
    return "#EF4444";
  }
}

createRoot(document.getElementById("root")).render(<App />);

