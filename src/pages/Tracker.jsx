import React, { useCallback, useEffect, useMemo, useState } from "react";
import dayjs from "dayjs";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { getUsageForDay } from "../services/tracker.js";
import { TRACKED_PLATFORMS } from "../utils/constants.js";
import { DATE_FORMAT, today } from "../utils/date.js";

// Distinct categorical colors per platform - not brand colors, just enough
// visual separation to scan the list quickly.
const PLATFORM_COLORS = {
  facebook: "#3B5BA5",
  youtube: "#C4432E",
  instagram: "#B24592",
  linkedin: "#2E6CA4",
  github: "#3D4451",
  twitter: "#2B93D1",
  reddit: "#D4732B"
};

function formatMinutes(totalMinutes) {
  const mins = Math.round(totalMinutes);
  if (mins < 1) return "0m";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export default function Tracker() {
  const [date, setDate] = useState(today());
  const [usage, setUsage] = useState({ byPlatform: {}, totalMinutes: 0, unavailable: false });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (d) => {
    setLoading(true);
    const result = await getUsageForDay(d);
    setUsage(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh(date);
  }, [date, refresh]);

  const rows = useMemo(() => {
    return TRACKED_PLATFORMS.map((p) => ({
      ...p,
      minutes: usage.byPlatform[p.key] || 0
    })).sort((a, b) => b.minutes - a.minutes);
  }, [usage]);

  const maxMinutes = Math.max(1, ...rows.map((r) => r.minutes));
  const isToday = date === today();

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      {/* Date navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setDate(dayjs(date).subtract(1, "day").format(DATE_FORMAT))}
          className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="font-display text-[13px] font-semibold text-ink">
          {isToday ? "Today" : dayjs(date).format("MMM D, YYYY")}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={isToday}
            onClick={() => setDate(dayjs(date).add(1, "day").format(DATE_FORMAT))}
            className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink disabled:opacity-30"
          >
            <ChevronRight size={15} />
          </button>
          <button
            type="button"
            onClick={() => refresh(date)}
            title="Refresh"
            className="flex h-7 w-7 items-center justify-center rounded-xl text-inkMuted hover:bg-surfaceAlt hover:text-ink"
          >
            <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {usage.unavailable ? (
        <div className="rounded-2xl border border-dashed border-border px-3 py-6 text-center text-[12px] text-inkMuted">
          The History API is only available once this is loaded as an
          actual Chrome extension (not in a plain browser tab during dev).
        </div>
      ) : loading ? (
        <p className="text-center text-xs text-inkMuted">Scanning browsing history...</p>
      ) : (
        <>
          <div className="rounded-2xl border border-border bg-surface px-3 py-3 shadow-soft">
            <p className="text-[11px] font-medium text-inkMuted">Total tracked time</p>
            <p className="font-display text-xl font-semibold text-ink">
              {formatMinutes(usage.totalMinutes)}
            </p>
          </div>

          {usage.totalMinutes === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-3 py-6 text-center text-[12px] text-inkMuted">
              No visits to tracked platforms on this day.
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {rows.map((r) => (
                <div key={r.key} className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold text-white"
                    style={{ backgroundColor: PLATFORM_COLORS[r.key] }}
                  >
                    {r.label.slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="truncate text-[12.5px] font-medium text-ink">
                        {r.label}
                      </span>
                      <span className="shrink-0 text-[11px] font-semibold text-inkMuted">
                        {formatMinutes(r.minutes)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surfaceAlt">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${(r.minutes / maxMinutes) * 100}%`,
                          backgroundColor: PLATFORM_COLORS[r.key]
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <p className="px-1 text-center text-[10px] leading-relaxed text-inkMuted">
            Estimated from browsing history timestamps, capped per gap - not
            a precise active-time stopwatch.
          </p>
        </>
      )}
    </div>
  );
}
