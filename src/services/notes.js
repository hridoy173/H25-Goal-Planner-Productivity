import { storageGet, storageSet, STORAGE_KEYS } from "./storage.js";
import { emit } from "../utils/eventBus.js";
import { today } from "../utils/date.js";

/**
 * notes.js
 * --------
 * CRUD helpers named per spec: saveNote, getNotes. Notes are deliberately
 * NOT unique-per-date (the spec allows multiple notes per day), so this
 * is a flat list filtered by date, same pattern as goals.js.
 *
 * Note shape: { id, date, content, createdAt, updatedAt }
 */

const genId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export async function getNotes() {
  const notes = await storageGet(STORAGE_KEYS.NOTES);
  return Array.isArray(notes) ? notes : [];
}

export async function saveNote(input) {
  const notes = await getNotes();
  const now = new Date().toISOString();
  const note = {
    id: genId(),
    date: input.date || today(),
    content: input.content?.trim() || "",
    createdAt: now,
    updatedAt: now
  };
  const next = [...notes, note];
  await storageSet(STORAGE_KEYS.NOTES, next);
  emit("notes:changed", { type: "create", note });
  return note;
}

export async function updateNote(id, patch) {
  const notes = await getNotes();
  let updated = null;
  const next = notes.map((n) => {
    if (n.id !== id) return n;
    updated = { ...n, ...patch, id: n.id, updatedAt: new Date().toISOString() };
    return updated;
  });
  await storageSet(STORAGE_KEYS.NOTES, next);
  emit("notes:changed", { type: "update", note: updated });
  return updated;
}

export async function deleteNote(id) {
  const notes = await getNotes();
  const next = notes.filter((n) => n.id !== id);
  await storageSet(STORAGE_KEYS.NOTES, next);
  emit("notes:changed", { type: "delete", id });
  return true;
}

export async function getNotesForDate(dateStr) {
  const notes = await getNotes();
  return notes.filter((n) => n.date === dateStr);
}

export async function getRecentNotes(limit = 3) {
  const notes = await getNotes();
  return [...notes]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}
