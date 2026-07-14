import React, { useEffect, useState } from "react";
import { X, Trash2, Check, ChevronUp, ChevronDown, Plus } from "lucide-react";
import {
  getRoadmaps,
  addRoadmapItem,
  toggleRoadmapItem,
  deleteRoadmapItem,
  moveRoadmapItem,
  updateRoadmap,
  deleteRoadmap,
  roadmapProgress
} from "../services/roadmaps.js";
import { on } from "../utils/eventBus.js";
import ProgressBar from "./ProgressBar.jsx";

export default function RoadmapDetailPanel({ roadmapId, onClose }) {
  const [roadmap, setRoadmap] = useState(null);
  const [newItemTitle, setNewItemTitle] = useState("");
  const [titleDraft, setTitleDraft] = useState("");
  const [editingTitle, setEditingTitle] = useState(false);

  const refresh = async () => {
    const all = await getRoadmaps();
    const found = all.find((r) => r.id === roadmapId) || null;
    setRoadmap(found);
    if (found) setTitleDraft(found.title);
  };

  useEffect(() => {
    if (!roadmapId) return;
    refresh();
    return on("roadmaps:changed", refresh);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadmapId]);

  if (!roadmapId || !roadmap) return null;

  const sortedItems = [...roadmap.items].sort((a, b) => a.order - b.order);
  const { percent, done, total } = roadmapProgress(roadmap);

  const handleAddItem = async () => {
    if (!newItemTitle.trim()) return;
    await addRoadmapItem(roadmap.id, newItemTitle);
    setNewItemTitle("");
  };

  const handleSaveTitle = async () => {
    setEditingTitle(false);
    if (titleDraft.trim() && titleDraft.trim() !== roadmap.title) {
      await updateRoadmap(roadmap.id, { title: titleDraft.trim() });
    } else {
      setTitleDraft(roadmap.title);
    }
  };

  const handleDeleteRoadmap = async () => {
    if (!window.confirm(`Delete the "${roadmap.title}" roadmap? This can't be undone.`)) return;
    await deleteRoadmap(roadmap.id);
    onClose();
  };

  return (
    <div className="absolute inset-0 z-40 flex items-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 bg-ink/30 backdrop-blur-xs"
      />
      <div className="relative z-10 flex max-h-[88%] w-full flex-col rounded-t-3xl border-t border-border bg-surface shadow-soft">
        <div className="border-b border-border px-4 py-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            {editingTitle ? (
              <input
                autoFocus
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={handleSaveTitle}
                onKeyDown={(e) => e.key === "Enter" && handleSaveTitle()}
                className="min-w-0 flex-1 rounded-lg border border-border bg-bg px-2 py-1 text-[13px] font-semibold text-ink outline-none focus:border-primary"
              />
            ) : (
              <h2
                onClick={() => setEditingTitle(true)}
                title="Tap to rename"
                className="min-w-0 flex-1 cursor-text truncate font-display text-[13px] font-semibold text-ink"
              >
                {roadmap.title}
              </h2>
            )}
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleDeleteRoadmap}
                title="Delete roadmap"
                className="flex h-7 w-7 items-center justify-center rounded-xl text-failed hover:bg-failed/10"
              >
                <Trash2 size={14} />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink"
              >
                <X size={15} />
              </button>
            </div>
          </div>
          <p className="mb-1.5 text-[11px] text-inkMuted">
            {total === 0 ? "No steps yet" : `${done} of ${total} steps complete (${percent}%)`}
          </p>
          <ProgressBar percent={percent} />
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3">
          {sortedItems.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border px-3 py-4 text-center text-[12px] text-inkMuted">
              No steps yet. Add your first one below.
            </p>
          ) : (
            <div className="flex flex-col gap-1.5">
              {sortedItems.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-xl border border-border bg-bg px-2.5 py-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleRoadmapItem(roadmap.id, item.id)}
                    title={item.completed ? "Mark incomplete" : "Mark complete"}
                    className={[
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors",
                      item.completed
                        ? "border-success bg-success text-white"
                        : "border-border text-transparent"
                    ].join(" ")}
                  >
                    <Check size={12} strokeWidth={3} />
                  </button>

                  <span
                    className={[
                      "min-w-0 flex-1 truncate text-[12.5px]",
                      item.completed ? "text-inkMuted line-through" : "text-ink"
                    ].join(" ")}
                  >
                    {item.title}
                  </span>

                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveRoadmapItem(roadmap.id, item.id, -1)}
                      disabled={idx === 0}
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-inkMuted hover:bg-surfaceAlt disabled:opacity-25"
                    >
                      <ChevronUp size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveRoadmapItem(roadmap.id, item.id, 1)}
                      disabled={idx === sortedItems.length - 1}
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-inkMuted hover:bg-surfaceAlt disabled:opacity-25"
                    >
                      <ChevronDown size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteRoadmapItem(roadmap.id, item.id)}
                      className="flex h-6 w-6 items-center justify-center rounded-lg text-inkMuted hover:bg-failed/10 hover:text-failed"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-1.5 border-t border-border px-4 py-3">
          <input
            type="text"
            value={newItemTitle}
            onChange={(e) => setNewItemTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddItem()}
            placeholder="Add a step..."
            className="flex-1 rounded-xl border border-border bg-bg px-3 py-2 text-[12.5px] text-ink outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={handleAddItem}
            disabled={!newItemTitle.trim()}
            className="flex items-center gap-1 rounded-xl bg-primary px-3 text-[12px] font-semibold text-white disabled:opacity-40"
          >
            <Plus size={14} strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </div>
  );
}
