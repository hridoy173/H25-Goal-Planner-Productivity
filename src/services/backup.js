import { storageGet, storageSet, STORAGE_KEYS, getSettings } from "./storage.js";
import { emit } from "../utils/eventBus.js";

/**
 * backup.js
 * ---------
 * Kept separate from storage.js so the "what does a backup file look
 * like" concern (shape, versioning) lives in one place, distinct from the
 * low-level get/set primitives.
 */

export async function exportAllData() {
  const [goals, notes, roadmaps, settings] = await Promise.all([
    storageGet(STORAGE_KEYS.GOALS),
    storageGet(STORAGE_KEYS.NOTES),
    storageGet(STORAGE_KEYS.ROADMAPS),
    getSettings()
  ]);
  return {
    app: "h25-goal-planner",
    version: 1,
    exportedAt: new Date().toISOString(),
    goals: goals || [],
    notes: notes || [],
    roadmaps: roadmaps || [],
    settings
  };
}

export async function importAllData(data) {
  if (!data || typeof data !== "object") {
    throw new Error("That file doesn't look like an H25 backup.");
  }
  await Promise.all([
    storageSet(STORAGE_KEYS.GOALS, Array.isArray(data.goals) ? data.goals : []),
    storageSet(STORAGE_KEYS.NOTES, Array.isArray(data.notes) ? data.notes : []),
    storageSet(STORAGE_KEYS.ROADMAPS, Array.isArray(data.roadmaps) ? data.roadmaps : [])
  ]);
  if (data.settings && typeof data.settings === "object") {
    await storageSet(STORAGE_KEYS.SETTINGS, data.settings);
  }
  emit("goals:changed");
  emit("notes:changed");
  emit("roadmaps:changed");
}

export async function resetAllData() {
  // Clears goals/notes/roadmaps only - dark mode and notification
  // preferences are left alone, since "reset data" reads as "clear my
  // content", not "forget my app preferences too".
  await Promise.all([
    storageSet(STORAGE_KEYS.GOALS, []),
    storageSet(STORAGE_KEYS.NOTES, []),
    storageSet(STORAGE_KEYS.ROADMAPS, [])
  ]);
  emit("goals:changed");
  emit("notes:changed");
  emit("roadmaps:changed");
}
