export const API_BASE = "http://localhost:8000";

export async function fetchAthletes() {
  const response = await fetch(`${API_BASE}/athletes`);
  if (!response.ok) {
    throw new Error("Could not load athlete profiles.");
  }
  return response.json();
}

export async function analyzeRecovery(inputs, signal) {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(inputs),
    signal,
  });
  if (!response.ok) {
    throw new Error("Could not analyze recovery state.");
  }
  return response.json();
}
