import React, { useState } from "react";

export function ControlPanel({ athletes, inputs, setInputs, onRefreshAthletes }) {
  const selected = athletes.find((athlete) => athlete.athlete_id === inputs.athlete_id);

  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [formName, setFormName] = useState("");
  const [formRestingHr, setFormRestingHr] = useState(60);
  const [formBaselineHrv, setFormBaselineHrv] = useState(70);
  const [formSleepTarget, setFormSleepTarget] = useState(8);
  const [formWeight, setFormWeight] = useState(75);

  const startEdit = () => {
    if (!selected) return;
    setFormName(selected.name);
    setFormRestingHr(selected.resting_hr);
    setFormBaselineHrv(selected.baseline_hrv);
    setFormSleepTarget(selected.target_sleep_hours);
    setFormWeight(selected.weight_kg);
    setIsEditing(true);
    setIsAdding(false);
  };

  const startAdd = () => {
    setFormName("");
    setFormRestingHr(60);
    setFormBaselineHrv(70);
    setFormSleepTarget(8);
    setFormWeight(75);
    setIsAdding(true);
    setIsEditing(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!formName.trim()) {
      alert("Name is required");
      return;
    }
    const id = isEditing ? selected.athlete_id : `athlete-${Date.now()}`;
    const payload = {
      athlete_id: id,
      name: formName,
      resting_hr: Number(formRestingHr),
      baseline_hrv: Number(formBaselineHrv),
      target_sleep_hours: Number(formSleepTarget),
      weight_kg: Number(formWeight)
    };

    try {
      const response = await fetch("http://localhost:8000/athletes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Failed to save profile");
      setIsEditing(false);
      setIsAdding(false);
      onRefreshAthletes(id);
    } catch (err) {
      alert("Error saving profile: " + err.message);
    }
  };

  if (isEditing || isAdding) {
    return (
      <section className="panel controls-panel">
        <div className="panel-heading">
          <span>{isEditing ? "Edit Baselines" : "Add New Athlete"}</span>
          <small>{isEditing ? selected?.name : "Create profile"}</small>
        </div>
        <form onSubmit={handleSave} className="athlete-form">
          <label>
            Name
            <input 
              type="text" 
              value={formName} 
              onChange={(e) => setFormName(e.target.value)} 
              placeholder="e.g. John Doe"
              required 
            />
          </label>
          <div className="form-row">
            <label>
              Resting HR (bpm)
              <input 
                type="number" 
                min="30" 
                max="120" 
                value={formRestingHr} 
                onChange={(e) => setFormRestingHr(Number(e.target.value))} 
                required 
              />
            </label>
            <label>
              Baseline HRV (ms)
              <input 
                type="number" 
                min="10" 
                max="200" 
                value={formBaselineHrv} 
                onChange={(e) => setFormBaselineHrv(Number(e.target.value))} 
                required 
              />
            </label>
          </div>
          <div className="form-row">
            <label>
              Sleep Target (h)
              <input 
                type="number" 
                step="0.5" 
                min="4" 
                max="12" 
                value={formSleepTarget} 
                onChange={(e) => setFormSleepTarget(Number(e.target.value))} 
                required 
              />
            </label>
            <label>
              Weight (kg)
              <input 
                type="number" 
                min="30" 
                max="200" 
                value={formWeight} 
                onChange={(e) => setFormWeight(Number(e.target.value))} 
                required 
              />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary">Save Profile</button>
            <button type="button" className="btn-secondary" onClick={() => { setIsEditing(false); setIsAdding(false); }}>Cancel</button>
          </div>
        </form>
      </section>
    );
  }

  return (
    <section className="panel controls-panel">
      <div className="panel-heading">
        <span>Sensor Data</span>
        <small>Simulation</small>
      </div>


      <div className="profile-selector-row">
        <label style={{ marginBottom: 0, flex: 1 }}>
          Athlete Profile
          <select value={inputs.athlete_id} onChange={(event) => update(setInputs, "athlete_id", event.target.value)}>
            {athletes.map((athlete) => (
              <option key={athlete.athlete_id} value={athlete.athlete_id}>
                {athlete.name}
              </option>
            ))}
          </select>
        </label>
        <div className="profile-actions">
          <button type="button" className="action-btn-small btn-edit" title="Edit Baselines" onClick={startEdit}>
            ✏️ Edit
          </button>
          <button type="button" className="action-btn-small btn-add" title="Add New Athlete" onClick={startAdd}>
            ➕ Add
          </button>
        </div>
      </div>

      {selected && (
        <div className="profile-strip">
          <Stat label="Weight" value={`${selected.weight_kg} kg`} />
          <Stat label="Resting HR" value={`${selected.resting_hr} bpm`} />
          <Stat label="Baseline HRV" value={`${selected.baseline_hrv} ms`} />
          <Stat label="Sleep Target" value={`${selected.target_sleep_hours} h`} />
        </div>
      )}

      <Slider label="Sleep Hours" min="0" max="10" step="0.5" value={inputs.sleep_hours} suffix="h" onChange={(value) => update(setInputs, "sleep_hours", Number(value))} />

      <label>
        Training Intensity
        <div className="segmented">
          {["Low", "Medium", "High"].map((option) => (
            <button
              type="button"
              key={option}
              className={inputs.training_intensity === option ? "active" : ""}
              onClick={() => update(setInputs, "training_intensity", option)}
            >
              {option}
            </button>
          ))}
        </div>
      </label>

      <Slider label="Training Duration" min="0" max="120" step="5" value={inputs.training_duration_minutes} suffix="min" onChange={(value) => update(setInputs, "training_duration_minutes", Number(value))} />
      <Slider label="Recovery Days" min="0" max="3" step="1" value={inputs.recovery_days} suffix="days" onChange={(value) => update(setInputs, "recovery_days", Number(value))} />
    </section>
  );
}


export function RecoveryPanel({ score, band, tone }) {
  return (
    <section className="panel recovery-panel">
      <div className="panel-heading">
        <span>Recovery Analysis</span>
        <small>{band ?? "Waiting for backend"}</small>
      </div>
      <div className="gauge-wrap">
        <svg viewBox="0 0 220 130" className="gauge">
          <path d="M 25 110 A 85 85 0 0 1 195 110" className="gauge-track" />
          <path
            d="M 25 110 A 85 85 0 0 1 195 110"
            className="gauge-value"
            style={{ strokeDasharray: `${score * 2.67} 267`, stroke: tone }}
          />
        </svg>
        <div className="score" style={{ color: tone }}>{score}</div>
        <div className="score-label">Recovery Score</div>
      </div>
      <div className="readiness-meter">
        <span>Fatigue</span>
        <div><i style={{ width: `${score}%`, background: tone }} /></div>
        <span>Ready</span>
      </div>
    </section>
  );
}

export function PhysiologyPanel({ data, activityMode }) {
  return (
    <section className="panel physiology-panel">
      <div className="panel-heading">
        <span>Live Physiological State</span>
        <small>Generated from controls</small>
      </div>
      <div className="metric-grid">
        <Metric label="Heart Rate" value={data ? `${data.heart_rate}` : "--"} unit="bpm" tone="#ff5b6e" />
        <Metric label="HRV" value={data ? `${data.hrv}` : "--"} unit="ms" tone="#28e09a" />
        <Metric label="Activity Load" value={data ? `${data.activity_load}` : "--"} unit={data?.activity_load_band ?? ""} tone="#ffb84d" />
        <Metric label="Activity Mode" value={activityMode ?? "--"} unit="recognized" tone="#16d9f7" />
      </div>
    </section>
  );
}

export function NeedsPanel({ needs }) {
  const rows = [
    ["Muscle Recovery", needs?.muscle_recovery],
    ["Glycogen Replenishment", needs?.glycogen_replenishment],
    ["Hydration Need", needs?.hydration],
    ["Energy Restoration", needs?.energy_restoration],
  ];
  return (
    <section className="panel needs-panel">
      <div className="panel-heading">
        <span>Recovery Needs</span>
        <small>Physiology to nutrition bridge</small>
      </div>
      <div className="need-list">
        {rows.map(([label, value]) => (
          <div className="need-row" key={label}>
            <span>{label}</span>
            <strong className={`need ${value?.toLowerCase() ?? "low"}`}>{value ?? "--"}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NutritionPanel({ targets, foods }) {
  return (
    <section className="panel nutrition-panel">
      <div className="panel-heading">
        <span>Nutrition Planner</span>
        <small>Quantified targets and foods</small>
      </div>
      <div className="target-grid">
        <Stat label="Protein" value={targets ? `${targets.protein_g} g` : "--"} />
        <Stat label="Carbs" value={targets ? `${targets.carbohydrates_g} g` : "--"} />
        <Stat label="Water" value={targets ? `${targets.water_l} L` : "--"} />
        <Stat label="Calories" value={targets ? `${targets.calories_kcal}` : "--"} />
      </div>
      <div className="meal-grid">
        {foods.map((item) => (
          <article className="meal-card" key={item.meal}>
            <h3>{item.meal}</h3>
            <p>{item.foods.join(" + ")}</p>
            <small>{item.protein_g}g protein - {item.carbohydrates_g}g carbs - {item.calories_kcal} kcal</small>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ExplainPanel({ explanation, isXaiGenerating, isXaiGenerated, onGenerate, onReset }) {
  if (isXaiGenerating) {
    return (
      <section className="panel explain-panel loading-state">
        <div className="xai-loading-wrap">
          <div className="loading-spinner"></div>
          <h3>Synthesizing Physiological Report...</h3>
          <p>Processing neural feature contributions and compiling action plans.</p>
        </div>
      </section>
    );
  }

  if (!isXaiGenerated) {
    return (
      <section className="panel explain-panel idle-state">
        <div className="xai-idle-wrap">
          <div className="xai-brain-icon">🧠</div>
          <h2>Explainable AI (XAI) Engine</h2>
          <p>
            Generate a personalized, deep-dive report that explains how your baseline physiological trends, sleep hygiene, and physical workload impact your recovery.
          </p>
          <button className="btn-generate-xai" onClick={onGenerate}>
            ⚡ Run XAI Recovery Diagnostic
          </button>
        </div>
      </section>
    );
  }

  // Parse explanation structure dynamically to support both new dict format and old list format fallback
  let summaryText = "";
  let featuresList = [];

  if (Array.isArray(explanation)) {
    featuresList = explanation;
    const active = featuresList.filter(f => f.impact_pct > 0);
    summaryText = active.length > 0 
      ? `Fatigue is primarily influenced by ${active[0].feature}. Prioritizing balanced rest and active recovery is recommended.`
      : "Physiological indicators are fully optimized. Your recovery state is excellent and you are ready for training.";
  } else {
    summaryText = explanation?.summary ?? "";
    featuresList = explanation?.features ?? [];
  }

  const getActionGuide = (row) => {
    if (row.action_guide) return row.action_guide;
    const guides = {
      "Sleep Deficit": "Prioritize sleeping at least 8 hours tonight. Avoid screen time, blue light, or heavy meals 2 hours before bed. Consider a brief afternoon nap.",
      "Low HRV": "Focus on active recovery (gentle walking, stretching, yoga) and parasympathetic activities. Avoid high-intensity exercises today.",
      "High Training Load": "Schedule a complete rest day or a very light mobility session to allow muscle fibers to repair and prevent overuse injuries.",
      "Elevated HR": "Ensure proper hydration and electrolyte replacement. Practice diaphragmatic breathing or meditation, and limit caffeine/stimulants.",
    };
    return guides[row.feature] ?? "Focus on rest and recovery to restore baseline levels.";
  };

  const max = Math.max(...featuresList.map((row) => row.impact_pct), 1);

  return (
    <section className="panel explain-panel active-report">
      <div className="panel-heading report-heading">
        <div>
          <span>Report</span>
          <small>Interactive Contribution & Action Guide</small>
        </div>
        <button className="btn-close-report" onClick={onReset} title="Close Report">
          ✕ Close
        </button>
      </div>

      <div className="xai-summary-card">
        <div className="badge-row">
          <span className="xai-badge">EXECUTIVE SUMMARY</span>
        </div>
        <p className="summary-text">{summaryText}</p>
      </div>

      <div className="xai-breakdown-section">
        <h3>Physiological Penalties & Action Items</h3>
        <div className="contribution-list-upgraded">
          {featuresList.map((row) => {
            const isPositive = row.feature === "Recovery Days";
            const isNeutral = row.impact_pct === 0;
            const barColor = isNeutral ? "#64748B" : (isPositive ? "#22C55E" : (row.impact_pct > 30 ? "#EF4444" : "#F59E0B"));

            return (
              <article className="contribution-card" key={row.feature}>
                <div className="contribution-meta">
                  <div>
                    <strong>{row.feature}</strong>
                    <span className="detail-txt">{row.detail}</span>
                  </div>
                  <span className="impact-badge" style={{ "--tone": barColor, color: barColor, border: `1px solid ${barColor}40`, background: `${barColor}12` }}>
                    {row.impact_pct}% Impact
                  </span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(row.impact_pct / max) * 100}%`, background: barColor }} />
                </div>
                <div className="action-guide-box" style={{ borderLeftColor: barColor, background: `${barColor}05` }}>
                  <span className="action-guide-title" style={{ color: barColor }}>📋 Action Item:</span>
                  <p className="action-guide-desc">{getActionGuide(row)}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Slider({ label, value, suffix, onChange, ...props }) {
  return (
    <label>
      <span className="slider-label"><span>{label}</span><b>{value} {suffix}</b></span>
      <input type="range" value={value} onChange={(event) => onChange(event.target.value)} {...props} />
    </label>
  );
}

function Metric({ label, value, unit, tone }) {
  return (
    <div className="metric-card" style={{ "--tone": tone }}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{unit}</small>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function update(setInputs, key, value) {
  setInputs((current) => ({ ...current, [key]: value }));
}
