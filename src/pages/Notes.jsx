import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { getNotes } from "../services/notes.js";
import { on } from "../utils/eventBus.js";
import { formatDisplay } from "../utils/date.js";
import NoteRow from "../components/NoteRow.jsx";
import NoteFormModal from "../components/NoteFormModal.jsx";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [creating, setCreating] = useState(false);

  const refresh = useCallback(async () => {
    const all = await getNotes();
    setNotes(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    return on("notes:changed", refresh);
  }, [refresh]);

  // Group notes by date, newest date first, newest note first within a date
  const groups = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = notes.filter((n) => !q || n.content.toLowerCase().includes(q));
    const byDate = new Map();
    for (const note of filtered) {
      if (!byDate.has(note.date)) byDate.set(note.date, []);
      byDate.get(note.date).push(note);
    }
    for (const list of byDate.values()) {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    return [...byDate.entries()].sort((a, b) => b[0].localeCompare(a[0]));
  }, [notes, search]);

  return (
    <div className="relative flex h-full flex-col">
      <div className="border-b border-border px-4 py-3">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-inkMuted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full rounded-xl border border-border bg-bg py-1.5 pl-8 pr-3 text-[12.5px] text-ink outline-none focus:border-primary"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <p className="text-center text-xs text-inkMuted">Loading...</p>
        ) : groups.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-3 py-6 text-center text-[12px] text-inkMuted">
            {notes.length === 0
              ? "No notes yet. Tap the + button to write your first one."
              : "No notes match your search."}
          </div>
        ) : (
          <div className="flex flex-col gap-4 pb-16">
            {groups.map(([date, dateNotes]) => (
              <section key={date}>
                <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-inkMuted">
                  {formatDisplay(date)}
                </h3>
                <div className="flex flex-col gap-2">
                  {dateNotes.map((n) => (
                    <NoteRow
                      key={n.id}
                      note={n}
                      hideDate
                      onClick={() => setEditingNote(n)}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setCreating(true)}
        title="Add note"
        className="absolute bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-soft active:scale-95"
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      <NoteFormModal
        open={Boolean(editingNote)}
        note={editingNote}
        onClose={() => setEditingNote(null)}
      />
      <NoteFormModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
