import React from "react";
import { STATUS, STATUS_COLORS, STATUS_LABELS, PRIORITY_LABELS } from "../utils/constants.js";
import { formatDisplayShort } from "../utils/date.js";

const STATUS_CYCLE = [STATUS.PENDING, STATUS.SUCCESS, STATUS.FAILED];

const PRIORITY_DOT = {
  low: "bg-inkMuted",
  medium: "bg-accent",
  high: "bg-failed"
};

export default function GoalRow({ goal, onCycleStatus, onClick }) {
  const nextStatus = () => {
    const idx = STATUS_CYCLE.indexOf(goal.status);
    return STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
  };

  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      className={[
        "flex items-center gap-2.5 rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-soft",
        onClick ? "cursor-pointer transition-colors hover:border-primary/40" : ""
      ].join(" ")}
    >
      <button
        type="button"
        title={`Status: ${STATUS_LABELS[goal.status]} - click to change`}
        onClick={(e) => {
          e.stopPropagation();
          onCycleStatus?.(goal.id, nextStatus());
        }}
        className="h-6 w-6 shrink-0 rounded-full border-2 transition-transform active:scale-90"
        style={{
          backgroundColor: `${STATUS_COLORS[goal.status]}26`,
          borderColor: STATUS_COLORS[goal.status]
        }}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-ink">{goal.title}</p>
        <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-inkMuted">
          <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[goal.priority]}`} />
          <span>{PRIORITY_LABELS[goal.priority]}</span>
          <span aria-hidden="true">·</span>
          <span>
            {goal.startDate === goal.endDate
              ? formatDisplayShort(goal.startDate)
              : `${formatDisplayShort(goal.startDate)} - ${formatDisplayShort(goal.endDate)}`}
          </span>
        </div>
      </div>
    </div>
  );
}
