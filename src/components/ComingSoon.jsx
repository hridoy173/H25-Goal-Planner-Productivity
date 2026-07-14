import React from "react";

export default function ComingSoon({ title, blurb, phase }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 px-8 text-center">
      <div className="mb-2 h-10 w-10 rounded-2xl border border-border bg-surfaceAlt" />
      <p className="font-display text-sm font-semibold text-ink">{title}</p>
      <p className="text-xs leading-relaxed text-inkMuted">{blurb}</p>
      <p className="mt-1 text-[11px] font-medium text-primary">Built in: {phase}</p>
    </div>
  );
}
