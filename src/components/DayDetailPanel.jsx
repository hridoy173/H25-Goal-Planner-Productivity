import React, { useEffect, useState } from "react";
import { X, Plus } from "lucide-react";
import { getGoalsForDate, updateGoal } from "../services/goals.js";
import { getNotesForDate, saveNote } from "../services/notes.js";
import { on, emit } from "../utils/eventBus.js";
import { formatDisplay } from "../utils/date.js";
import GoalRow from "./GoalRow.jsx";
import NoteRow from "./NoteRow.jsx";

export default function DayDetailPanel({ date, onClose }) {
  const [goals, setGoals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  const refresh = async () => {
    const [g, n] = await Promise.all([getGoalsForDate(date), getNotesForDate(date)]);
    setGoals(g);
    setNotes(n);
  };

  useEffect(() => {
    if (!date) return;
    refresh();
    setNoteDraft("");
    const offGoals = on("goals:changed", refresh);
    const offNotes = on("notes:changed", refresh);
    return () => {
      offGoals();
      offNotes();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  if (!date) return null;

  const handleCycleStatus = (id, status) => updateGoal(id, { status });

  const handleAddGoal = () => {
    onClose();
    emit("ui:quickadd:open", { date });
  };

  const handleSaveNote = async () => {
    if (!noteDraft.trim() || savingNote) return;
    setSavingNote(true);
    try {
      await saveNote({ date, content: noteDraft });
      setNoteDraft("");
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="absolute inset-0 z-40 flex items-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30 backdrop-blur-xs"
      />
      <div className="relative z-10 flex max-h-[80%] w-full flex-col rounded-t-3xl border-t border-border bg-surface shadow-soft">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-display text-sm font-semibold text-ink">
            {formatDisplay(date)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          <section className="mb-4">
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[11px] font-semibold uppercase tracking-wide text-inkMuted">
                Goals
              </h3>
              <button
                type="button"
                onClick={handleAddGoal}
                className="flex items-center gap-1 rounded-lg bg-primarySoft px-2 py-1 text-[11px] font-semibold text-primary"
              >
                <Plus size={12} strokeWidth={2.5} />
                Add
              </button>
            </div>
            {goals.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-border px-3 py-3 text-center text-[12px] text-inkMuted">
                No goals on this date.
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {goals.map((g) => (
                  <GoalRow key={g.id} goal={g} onCycleStatus={handleCycleStatus} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-inkMuted">
              Notes
            </h3>
            {notes.length > 0 && (
              <div className="mb-2 flex flex-col gap-2">
                {notes.map((n) => (
                  <NoteRow key={n.id} note={n} />
                ))}
              </div>
            )}
            <div className="flex gap-1.5">
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSaveNote()}
                placeholder="Write a note for this day..."
                className="flex-1 rounded-xl border border-border bg-bg px-3 py-2 text-[12.5px] text-ink outline-none focus:border-primary"
              />
              <button
                type="button"
                onClick={handleSaveNote}
                disabled={!noteDraft.trim() || savingNote}
                className="rounded-xl bg-primary px-3 text-[12px] font-semibold text-white disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
