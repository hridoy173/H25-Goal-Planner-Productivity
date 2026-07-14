import React, { useEffect, useState } from "react";
import { X, Trash2 } from "lucide-react";
import { saveNote, updateNote, deleteNote } from "../services/notes.js";
import { today } from "../utils/date.js";

const formFromNote = (note, initialDate) => ({
  date: note?.date || initialDate || today(),
  content: note?.content || ""
});

export default function NoteFormModal({ open, onClose, initialDate, note }) {
  const isEdit = Boolean(note);
  const [form, setForm] = useState(formFromNote(note, initialDate));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (open) setForm(formFromNote(note, initialDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, note?.id, initialDate]);

  if (!open) return null;

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const handleSave = async () => {
    if (!form.content.trim() || saving) return;
    setSaving(true);
    try {
      if (isEdit) {
        await updateNote(note.id, form);
      } else {
        await saveNote(form);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    if (!window.confirm("Delete this note? This can't be undone.")) return;
    setDeleting(true);
    try {
      await deleteNote(note.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30 backdrop-blur-xs"
      />
      <div className="relative z-10 w-full rounded-t-3xl border-t border-border bg-surface p-4 shadow-soft">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-ink">
            {isEdit ? "Edit Note" : "New Note"}
          </h2>
          <div className="flex items-center gap-1">
            {isEdit && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                title="Delete note"
                className="flex h-7 w-7 items-center justify-center rounded-xl text-failed hover:bg-failed/10 disabled:opacity-40"
              >
                <Trash2 size={14} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink"
            >
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <label className="text-[11px] font-medium text-inkMuted">
            Date
            <input
              type="date"
              value={form.date}
              onChange={(e) => update({ date: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-bg px-2 py-1.5 text-[12.5px] text-ink outline-none focus:border-primary"
            />
          </label>

          <textarea
            autoFocus
            placeholder="Write your note..."
            value={form.content}
            onChange={(e) => update({ content: e.target.value })}
            rows={5}
            className="w-full resize-none rounded-xl border border-border bg-bg px-3 py-2 text-[13px] leading-relaxed text-ink outline-none focus:border-primary"
          />

          <button
            type="button"
            onClick={handleSave}
            disabled={!form.content.trim() || saving}
            className="w-full rounded-xl bg-primary py-2.5 text-[13px] font-semibold text-white shadow-soft transition-opacity disabled:opacity-40"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Save Note"}
          </button>
        </div>
      </div>
    </div>
  );
}
