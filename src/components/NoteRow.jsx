import React from "react";
import { formatDisplayShort } from "../utils/date.js";

export default function NoteRow({ note, onClick, hideDate }) {
  return (
    <div
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onClick={onClick}
      className={[
        "rounded-2xl border border-border bg-surface px-3 py-2.5 shadow-soft",
        onClick ? "cursor-pointer transition-colors hover:border-primary/40" : ""
      ].join(" ")}
    >
      {!hideDate && (
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-primary">
            {formatDisplayShort(note.date)}
          </span>
        </div>
      )}
      <p className="line-clamp-2 text-[12.5px] leading-snug text-ink">
        {note.content || <span className="text-inkMuted">Empty note</span>}
      </p>
    </div>
  );
}
