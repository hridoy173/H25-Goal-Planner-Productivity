import React from "react";

export default function StatCard({ label, value, colorVar }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-soft">
      <span className="text-[11px] font-medium text-inkMuted">{label}</span>
      <span
        className="font-display text-xl font-semibold tabular-nums"
        style={colorVar ? { color: colorVar } : undefined}
      >
        {value}
      </span>
    </div>
  );
}
