import React from "react";
import { ChevronRight } from "lucide-react";
import ProgressBar from "./ProgressBar.jsx";
import { roadmapProgress } from "../services/roadmaps.js";

export default function RoadmapCard({ roadmap, onClick }) {
  const { total, done, percent } = roadmapProgress(roadmap);

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-3 text-left shadow-soft transition-colors hover:border-primary/40"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold text-ink">{roadmap.title}</p>
        <p className="mb-1.5 text-[11px] text-inkMuted">
          {total === 0 ? "No steps yet" : `${done} of ${total} steps complete`}
        </p>
        <ProgressBar percent={percent} />
      </div>
      <ChevronRight size={16} className="shrink-0 text-inkMuted" />
    </button>
  );
}
