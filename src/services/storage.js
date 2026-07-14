/**
 * storage.js
 * ----------
 * Thin, promise-based wrapper around chrome.storage.local.
 * Every other service (goals, notes, roadmap, tracker, settings...) is built
 * on top of these three primitives, so the storage engine stays in exactly
 * one place and every feature gets the same get/set/remove semantics.
 *
 * Why not just call chrome.storage.local directly everywhere?
 * - chrome.storage.local's callback API is awkward to use with async/await.
 * - Centralizing it means we can swap the backend later (e.g. the
 *   localStorage fallback below, for local `vite dev` testing outside
 *   the extension) without touching feature code.
 *
 * IMPORTANT: inside the actual built/loaded Chrome extension,
 * chrome.storage.local is always used, and it already persists across
 * popup refresh, browser restart, everything - that part needs no fix.
 * The localStorage fallback below only kicks in when chrome.storage
 * doesn't exist at all, i.e. `npm run dev` in a plain browser tab.
 */

const hasChromeStorage = () =>
  typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;

// Dev-only fallback so data survives a page refresh when previewing with
// `npm run dev` in a normal browser tab (chrome.storage doesn't exist
// there at all). Namespaced under a prefix so it never collides with
// anything else the browser might have in localStorage for this origin.
const DEV_PREFIX = "h25_dev__";

function devGet(key) {
  try {
    const raw = localStorage.getItem(DEV_PREFIX + key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch (err) {
    console.warn("[H25] dev localStorage read failed:", err);
    return undefined;
  }
}

function devSet(key, value) {
  try {
    localStorage.setItem(DEV_PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.warn("[H25] dev localStorage write failed:", err);
  }
}

function devRemove(key) {
  try {
    localStorage.removeItem(DEV_PREFIX + key);
  } catch (err) {
    console.warn("[H25] dev localStorage remove failed:", err);
  }
}

export function storageGet(key) {
  if (!hasChromeStorage()) {
    return Promise.resolve(devGet(key));
  }
  return new Promise((resolve, reject) => {
    chrome.storage.local.get([key], (result) => {
      if (chrome.runtime.lastError) return reject(chrome.runtime.lastError);
      resolve(result[key]);
    });
  });
}

export function storageSet(key, value) {
  if (!hasChromeStorage()) {
    devSet(key, value);
    return Promise.resolve(true);
  }
  return new Promise((resolve, reject) => {
    chrome.storage.local.set({ [key]: value }, () => {
      if (chrome.runtime.lastError) return reject(chrome.runtime.lastError);
      resolve(true);
    });
  });
}

export function storageRemove(key) {
  if (!hasChromeStorage()) {
    devRemove(key);
    return Promise.resolve(true);
  }
  return new Promise((resolve, reject) => {
    chrome.storage.local.remove(key, () => {
      if (chrome.runtime.lastError) return reject(chrome.runtime.lastError);
      resolve(true);
    });
  });
}

// Storage keys are centralized here so a typo never silently creates a
// second, orphaned bucket of data.
export const STORAGE_KEYS = {
  GOALS: "h25_goals",
  NOTES: "h25_notes",
  ROADMAPS: "h25_roadmaps",
  SETTINGS: "h25_settings",
  TRACKER: "h25_tracker"
};

// ---- Settings (needed immediately for Dark Mode, built in this phase) ----

export const DEFAULT_SETTINGS = {
  darkMode: false,
  notificationsEnabled: true
};

export async function getSettings() {
  const settings = await storageGet(STORAGE_KEYS.SETTINGS);
  return { ...DEFAULT_SETTINGS, ...(settings || {}) };
}

export async function saveSettings(partialSettings) {
  const current = await getSettings();
  const next = { ...current, ...partialSettings };
  await storageSet(STORAGE_KEYS.SETTINGS, next);
  return next;
}
