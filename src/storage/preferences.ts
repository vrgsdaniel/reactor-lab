import type { Preferences } from "../feedback";

// Read these two flags synchronously before the first interaction.
// Progress and notebook records belong in Dexie over IndexedDB.
const key = "reactor-lab.feedback";

export function loadPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
    return { sound: saved?.sound === true, haptics: saved?.haptics === true };
  } catch {
    return { sound: false, haptics: false };
  }
}

export function savePreferences(preferences: Preferences): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(preferences));
    return true;
  } catch {
    return false;
  }
}
