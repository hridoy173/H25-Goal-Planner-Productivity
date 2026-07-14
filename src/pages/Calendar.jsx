import React, { useCallback, useEffect, useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import dayjs from "dayjs";
import { getGoals } from "../services/goals.js";
import { getNotes } from "../services/notes.js";
import { on } from "../utils/eventBus.js";
import { DATE_FORMAT, isBetweenInclusive, today } from "../utils/date.js";
import { STATUS, STATUS_COLORS } from "../utils/constants.js";
import DayDetailPanel from "../components/DayDetailPanel.jsx";

export default function CalendarPage() {
  const [goals, setGoals] = useState([]);
  const [notes, setNotes] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);

  const refresh = useCallback(async () => {
    const [g, n] = await Promise.all([getGoals(), getNotes()]);
    setGoals(g);
    setNotes(n);
  }, []);

  useEffect(() => {
    refresh();
    const offGoals = on("goals:changed", refresh);
    const offNotes = on("notes:changed", refresh);
    return () => {
      offGoals();
      offNotes();
    };
  }, [refresh]);

  // date string ("YYYY-MM-DD") -> notes created on that date, so a range
  // goal spanning many days still shows the right count on each day
  const notesCountByDate = useMemo(() => {
    const map = new Map();
    for (const note of notes) {
      map.set(note.date, (map.get(note.date) || 0) + 1);
    }
    return map;
  }, [notes]);

  // date string -> every goal covering that date (title + status), so a
  // multi-day goal (e.g. "Read 5 books" from Jul 1 - Jul 10) shows its
  // title on every one of those days, not just where it starts.
  const goalsByDate = useMemo(() => {
    const map = new Map();
    // Cap the scan to a reasonable window around "today" so a huge goal
    // history doesn't do unbounded per-day work; goal ranges rarely span
    // more than a year in a planner like this.
    const rangeStart = dayjs().subtract(1, "year");
    const rangeEnd = dayjs().add(1, "year");

    for (const goal of goals) {
      let cursor = dayjs(goal.startDate).isAfter(rangeStart) ? dayjs(goal.startDate) : rangeStart;
      const end = dayjs(goal.endDate).isBefore(rangeEnd) ? dayjs(goal.endDate) : rangeEnd;
      while (cursor.isSame(end, "day") || cursor.isBefore(end, "day")) {
        const key = cursor.format(DATE_FORMAT);
        if (isBetweenInclusive(key, goal.startDate, goal.endDate)) {
          if (!map.has(key)) map.set(key, []);
          map.get(key).push(goal);
        }
        cursor = cursor.add(1, "day");
      }
    }
    // Highest priority first so the most important goal is the one that
    // actually gets shown when a day is too narrow to show them all.
    const priorityRank = { high: 0, medium: 1, low: 2 };
    for (const list of map.values()) {
      list.sort((a, b) => (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1));
    }
    return map;
  }, [goals]);

  return (
    <div className="relative flex h-full flex-col px-3 py-3">
      <div className="h25-calendar flex-1 overflow-hidden rounded-2xl border border-border bg-surface p-2 shadow-soft">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{ left: "prev", center: "title", right: "next" }}
          height="auto"
          fixedWeekCount={false}
          dayMaxEvents={false}
          dayCellContent={(args) => {
            const dateStr = dayjs(args.date).format(DATE_FORMAT);
            const dayGoals = goalsByDate.get(dateStr);
            const noteCount = notesCountByDate.get(dateStr) || 0;
            const isToday = dateStr === today();
            const goalCount = dayGoals?.length || 0;
            const primaryGoal = dayGoals?.[0];

            return (
              <div
                title={dayGoals ? dayGoals.map((g) => g.title).join(", ") : undefined}
                className="flex h-full w-full flex-col items-center justify-center gap-0.5 overflow-hidden px-0.5 pt-0.5"
              >
                <span
                  className={[
                    "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full text-[10.5px]",
                    isToday ? "bg-primary font-semibold text-white" : "text-ink"
                  ].join(" ")}
                >
                  {args.dayNumberText.replace(".", "")}
                </span>

                {goalCount > 0 && (
                  <span
                    className="text-[8.5px] font-semibold leading-none"
                    style={{ color: STATUS_COLORS[primaryGoal.status] }}
                  >
                    {goalCount} goal{goalCount > 1 ? "s" : ""}
                  </span>
                )}

                {noteCount > 0 && (
                  <span className="text-[8px] font-medium leading-none text-inkMuted">
                    {noteCount} note{noteCount > 1 ? "s" : ""}
                  </span>
                )}
              </div>
            );
          }}
          dateClick={(info) => setSelectedDate(info.dateStr)}
        />
      </div>

      {/* Legend */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-1 text-center text-[10.5px] text-inkMuted">
        <LegendDot color={STATUS_COLORS[STATUS.SUCCESS]} label="Success" />
        <LegendDot color={STATUS_COLORS[STATUS.PENDING]} label="Pending" />
        <LegendDot color={STATUS_COLORS[STATUS.FAILED]} label="Failed" />
        <span>goal count colored by top-priority goal's status</span>
      </div>

      <DayDetailPanel date={selectedDate} onClose={() => setSelectedDate(null)} />
    </div>
  );
}

function LegendDot({ color, label }) {
  return (
    <span className="flex items-center gap-1">
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}
