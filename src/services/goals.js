import { storageGet, storageSet, STORAGE_KEYS } from "./storage.js";
import { emit } from "../utils/eventBus.js";
import { today, isBetweenInclusive } from "../utils/date.js";
import { STATUS, PRIORITY } from "../utils/constants.js";

/**
 * goals.js
 * --------
 * Reusable CRUD helpers named exactly per the project spec: saveGoal,
 * getGoals, updateGoal, deleteGoal. Every write emits "goals:changed" on
 * the event bus so any mounted page (Dashboard now, Calendar/Goals/
 * Analytics later) can refetch and stay in sync without a global store.
 *
 * Goal shape:
 * { id, title, description, startDate, endDate, priority, status, createdAt, updatedAt }
 */

const genId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `goal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export async function getGoals() {
  const goals = await storageGet(STORAGE_KEYS.GOALS);
  return Array.isArray(goals) ? goals : [];
}

export async function saveGoal(input) {
  const goals = await getGoals();
  const now = new Date().toISOString();
  const goal = {
    id: genId(),
    title: input.title?.trim() || "Untitled goal",
    description: input.description?.trim() || "",
    startDate: input.startDate || today(),
    endDate: input.endDate || input.startDate || today(),
    priority: input.priority || PRIORITY.MEDIUM,
    status: input.status || STATUS.PENDING,
    createdAt: now,
    updatedAt: now
  };
  const next = [...goals, goal];
  await storageSet(STORAGE_KEYS.GOALS, next);
  emit("goals:changed", { type: "create", goal });
  return goal;
}

export async function updateGoal(id, patch) {
  const goals = await getGoals();
  let updated = null;
  const next = goals.map((g) => {
    if (g.id !== id) return g;
    updated = { ...g, ...patch, id: g.id, updatedAt: new Date().toISOString() };
    return updated;
  });
  await storageSet(STORAGE_KEYS.GOALS, next);
  emit("goals:changed", { type: "update", goal: updated });
  return updated;
}

export async function deleteGoal(id) {
  const goals = await getGoals();
  const next = goals.filter((g) => g.id !== id);
  await storageSet(STORAGE_KEYS.GOALS, next);
  emit("goals:changed", { type: "delete", id });
  return true;
}

// ---- Derived queries used by Dashboard / Calendar / Analytics ----

export async function getGoalsForDate(dateStr) {
  const goals = await getGoals();
  return goals.filter((g) => isBetweenInclusive(dateStr, g.startDate, g.endDate));
}

export async function getTodayGoals() {
  return getGoalsForDate(today());
}

export async function getUpcomingGoals(limit = 5) {
  const goals = await getGoals();
  const t = today();
  return goals
    .filter((g) => g.startDate > t)
    .sort((a, b) => a.startDate.localeCompare(b.startDate))
    .slice(0, limit);
}

export async function getGoalStats() {
  const goals = await getGoals();
  return {
    total: goals.length,
    success: goals.filter((g) => g.status === STATUS.SUCCESS).length,
    pending: goals.filter((g) => g.status === STATUS.PENDING).length,
    failed: goals.filter((g) => g.status === STATUS.FAILED).length
  };
}
