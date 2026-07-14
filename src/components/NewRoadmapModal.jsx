import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import { saveRoadmap } from "../services/roadmaps.js";

export default function NewRoadmapModal({ open, onClose, onCreated }) {
  const [title, setTitle] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setTitle("");
  }, [open]);

  if (!open) return null;

  const handleSave = async () => {
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      const roadmap = await saveRoadmap({ title });
      onClose();
      onCreated?.(roadmap.id);
    } finally {
      setSaving(false);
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
          <h2 className="font-display text-sm font-semibold text-ink">New Roadmap</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink"
          >
            <X size={15} />
          </button>
        </div>
        <div className="flex flex-col gap-3">
          <input
            autoFocus
            type="text"
            placeholder='e.g. "Become Full Stack Developer"'
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            className="w-full rounded-xl border border-border bg-bg px-3 py-2 text-[13px] text-ink outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={handleSave}
            disabled={!title.trim() || saving}
            className="w-full rounded-xl bg-primary py-2.5 text-[13px] font-semibold text-white shadow-soft transition-opacity disabled:opacity-40"
          >
            {saving ? "Creating..." : "Create Roadmap"}
          </button>
        </div>
      </div>
    </div>
  );
}
