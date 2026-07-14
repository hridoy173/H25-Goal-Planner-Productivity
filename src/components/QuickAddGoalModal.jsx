import React, { useEffect, useState } from "react";
import { X, Trash2 } from "lucide-react";
import { saveGoal, updateGoal, deleteGoal } from "../services/goals.js";
import {
  PRIORITY,
  PRIORITY_LABELS,
  STATUS,
  STATUS_LABELS,
  STATUS_COLORS
} from "../utils/constants.js";
import { today } from "../utils/date.js";

/**
 * Shared goal form, used two ways:
 *  - Create mode: `goal` is null. Opened from TopBar "+", Dashboard's
 *    "Add Goal", or a clicked Calendar day (via `initialDate`).
 *  - Edit mode: `goal` is an existing goal object. Opened by tapping a
 *    goal row on the Goals page. Adds a Status field and a Delete action.
 */
const formFromGoal = (goal, initialDate) => ({
  title: goal?.title || "",
  description: goal?.description || "",
  startDate: goal?.startDate || initialDate || today(),
  endDate: goal?.endDate || initialDate || today(),
  priority: goal?.priority || PRIORITY.MEDIUM,
  status: goal?.status || STATUS.PENDING
});

export default function QuickAddGoalModal({ open, onClose, initialDate, goal }) {
  const isEdit = Boolean(goal);
  const [form, setForm] = useState(formFromGoal(goal, initialDate));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Reset the form each time the sheet is opened fresh, honoring either
  // the goal being edited or whatever date it was opened for
  useEffect(() => {
    if (open) setForm(formFromGoal(goal, initialDate));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, goal?.id, initialDate]);

  if (!open) return null;

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));

  const handleSave = async () => {
    if (!form.title.trim() || saving) return;
    setSaving(true);
    try {
      const payload = {
        ...form,
        // keep end date valid if the user picks an end before the start
        endDate: form.endDate < form.startDate ? form.startDate : form.endDate
      };
      if (isEdit) {
        await updateGoal(goal.id, payload);
      } else {
        await saveGoal(payload);
      }
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (deleting) return;
    if (!window.confirm(`Delete "${goal.title}"? This can't be undone.`)) return;
    setDeleting(true);
    try {
      await deleteGoal(goal.id);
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
      <div className="relative z-10 max-h-[88%] w-full overflow-y-auto rounded-t-3xl border-t border-border bg-surface p-4 shadow-soft">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold text-ink">
            {isEdit ? "Edit Goal" : "New Goal"}
          </h2>
          <div className="flex items-center gap-1">
            {isEdit && (
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                title="Delete goal"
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
          <input
            autoFocus
            type="text"
            placeholder="Goal title"
            value={form.title}
            onChange={(e) => update({ title: e.target.value })}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-[13px] text-ink outline-none focus:border-primary"
          />

          <textarea
            placeholder="Description (optional)"
            value={form.description}
            onChange={(e) => update({ description: e.target.value })}
            rows={2}
            className="w-full resize-none rounded-xl border border-border bg-bg px-3 py-2 text-[13px] text-ink outline-none focus:border-primary"
          />

          <div className="flex gap-2">
            <label className="flex-1 text-[11px] font-medium text-inkMuted">
              Start
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => update({ startDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-bg px-2 py-1.5 text-[12.5px] text-ink outline-none focus:border-primary"
              />
            </label>
            <label className="flex-1 text-[11px] font-medium text-inkMuted">
              End
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => update({ endDate: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-bg px-2 py-1.5 text-[12.5px] text-ink outline-none focus:border-primary"
              />
            </label>
          </div>

          <div>
            <span className="text-[11px] font-medium text-inkMuted">Priority</span>
            <div className="mt-1 flex gap-1.5">
              {Object.values(PRIORITY).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => update({ priority: p })}
                  className={[
                    "flex-1 rounded-xl border px-2 py-1.5 text-[12px] font-medium transition-colors",
                    form.priority === p
                      ? "border-primary bg-primarySoft text-primary"
                      : "border-border text-inkMuted hover:text-ink"
                  ].join(" ")}
                >
                  {PRIORITY_LABELS[p]}
                </button>
              ))}
            </div>
          </div>

          {isEdit && (
            <div>
              <span className="text-[11px] font-medium text-inkMuted">Status</span>
              <div className="mt-1 flex gap-1.5">
                {Object.values(STATUS).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => update({ status: s })}
                    className={[
                      "flex-1 rounded-xl border px-2 py-1.5 text-[12px] font-medium transition-colors"
                    ].join(" ")}
                    style={
                      form.status === s
                        ? {
                            borderColor: STATUS_COLORS[s],
                            backgroundColor: `${STATUS_COLORS[s]}1A`,
                            color: STATUS_COLORS[s]
                          }
                        : undefined
                    }
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={!form.title.trim() || saving}
            className="mt-1 w-full rounded-xl bg-primary py-2.5 text-[13px] font-semibold text-white shadow-soft transition-opacity disabled:opacity-40"
          >
            {saving ? "Saving..." : isEdit ? "Save Changes" : "Save Goal"}
          </button>
        </div>
      </div>
    </div>
  );
}
