import { storageGet, storageSet, STORAGE_KEYS } from "./storage.js";
import { emit } from "../utils/eventBus.js";

/**
 * roadmaps.js
 * -----------
 * A Roadmap is a named, ordered checklist (e.g. "Become Full Stack
 * Developer" -> HTML, CSS, JavaScript, React, ...). Items live nested
 * inside their roadmap rather than as a separate flat collection, since
 * they're always read/written together and never queried across roadmaps.
 *
 * Roadmap shape:
 * { id, title, items: [{ id, title, completed, order }], createdAt, updatedAt }
 */

const genId = (prefix) =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export async function getRoadmaps() {
  const roadmaps = await storageGet(STORAGE_KEYS.ROADMAPS);
  return Array.isArray(roadmaps) ? roadmaps : [];
}

async function writeRoadmaps(roadmaps) {
  await storageSet(STORAGE_KEYS.ROADMAPS, roadmaps);
  emit("roadmaps:changed");
}

export async function saveRoadmap({ title }) {
  const roadmaps = await getRoadmaps();
  const now = new Date().toISOString();
  const roadmap = {
    id: genId("roadmap"),
    title: title?.trim() || "Untitled roadmap",
    items: [],
    createdAt: now,
    updatedAt: now
  };
  await writeRoadmaps([...roadmaps, roadmap]);
  return roadmap;
}

export async function updateRoadmap(id, patch) {
  const roadmaps = await getRoadmaps();
  const next = roadmaps.map((r) =>
    r.id === id ? { ...r, ...patch, id: r.id, updatedAt: new Date().toISOString() } : r
  );
  await writeRoadmaps(next);
}

export async function deleteRoadmap(id) {
  const roadmaps = await getRoadmaps();
  await writeRoadmaps(roadmaps.filter((r) => r.id !== id));
}

// ---- Item-level helpers (operate on the parent roadmap's items array) ----

function withItems(roadmap, itemsUpdater) {
  return {
    ...roadmap,
    items: itemsUpdater(roadmap.items),
    updatedAt: new Date().toISOString()
  };
}

export async function addRoadmapItem(roadmapId, title) {
  const roadmaps = await getRoadmaps();
  const next = roadmaps.map((r) => {
    if (r.id !== roadmapId) return r;
    const newItem = {
      id: genId("item"),
      title: title?.trim() || "Untitled step",
      completed: false,
      order: r.items.length
    };
    return withItems(r, (items) => [...items, newItem]);
  });
  await writeRoadmaps(next);
}

export async function toggleRoadmapItem(roadmapId, itemId) {
  const roadmaps = await getRoadmaps();
  const next = roadmaps.map((r) => {
    if (r.id !== roadmapId) return r;
    return withItems(r, (items) =>
      items.map((it) => (it.id === itemId ? { ...it, completed: !it.completed } : it))
    );
  });
  await writeRoadmaps(next);
}

export async function deleteRoadmapItem(roadmapId, itemId) {
  const roadmaps = await getRoadmaps();
  const next = roadmaps.map((r) => {
    if (r.id !== roadmapId) return r;
    return withItems(r, (items) =>
      items.filter((it) => it.id !== itemId).map((it, idx) => ({ ...it, order: idx }))
    );
  });
  await writeRoadmaps(next);
}

// direction: -1 to move up (earlier), 1 to move down (later)
export async function moveRoadmapItem(roadmapId, itemId, direction) {
  const roadmaps = await getRoadmaps();
  const next = roadmaps.map((r) => {
    if (r.id !== roadmapId) return r;
    return withItems(r, (items) => {
      const sorted = [...items].sort((a, b) => a.order - b.order);
      const idx = sorted.findIndex((it) => it.id === itemId);
      const targetIdx = idx + direction;
      if (idx === -1 || targetIdx < 0 || targetIdx >= sorted.length) return items;
      [sorted[idx], sorted[targetIdx]] = [sorted[targetIdx], sorted[idx]];
      return sorted.map((it, i) => ({ ...it, order: i }));
    });
  });
  await writeRoadmaps(next);
}

export function roadmapProgress(roadmap) {
  const total = roadmap.items.length;
  const done = roadmap.items.filter((it) => it.completed).length;
  return { total, done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}
