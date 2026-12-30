const key = "reactor-lab.onboarding";

export function hasCompletedOnboarding() {
  try {
    return localStorage.getItem(key) === "complete";
  } catch {
    return false;
  }
}

export function completeOnboarding() {
  try {
    localStorage.setItem(key, "complete");
  } catch {
    // When storage is unavailable, still allow the experiment this session.
  }
}
