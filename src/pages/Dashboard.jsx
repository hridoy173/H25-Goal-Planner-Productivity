import React, { useEffect, useState, useCallback } from "react";
import dayjs from "dayjs";
import { Plus } from "lucide-react";
import {
  getTodayGoals,
  getUpcomingGoals,
  getGoalStats,
  updateGoal
} from "../services/goals.js";
import { getRecentNotes } from "../services/notes.js";
import { on, emit } from "../utils/eventBus.js";
import GoalRow from "../components/GoalRow.jsx";
import NoteRow from "../components/NoteRow.jsx";
import StatCard from "../components/StatCard.jsx";

export default function Dashboard() {
  const [todayGoals, setTodayGoals] = useState([]);
  const [upcomingGoals, setUpcomingGoals] = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);
  const [stats, setStats] = useState({ total: 0, success: 0, pending: 0, failed: 0 });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [tGoals, uGoals, notes, goalStats] = await Promise.all([
      getTodayGoals(),
      getUpcomingGoals(5),
      getRecentNotes(3),
      getGoalStats()
    ]);
    setTodayGoals(tGoals);
    setUpcomingGoals(uGoals);
    setRecentNotes(notes);
    setStats(goalStats);
    setLoading(false);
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

  const handleCycleStatus = (id, status) => updateGoal(id, { status });

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-inkMuted">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-4">
      {/* Greeting */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium text-inkMuted">
            {dayjs().format("dddd, MMM D")}
          </p>
          <h2 className="font-display text-base font-semibold text-ink">
            {todayGoals.length > 0
              ? `${todayGoals.length} goal${todayGoals.length > 1 ? "s" : ""} today`
              : "Nothing due today"}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => emit("ui:quickadd:open")}
          className="flex items-center gap-1 rounded-xl bg-primary px-2.5 py-2 text-[12px] font-semibold text-white shadow-soft active:scale-95"
        >
          <Plus size={14} strokeWidth={2.5} />
          Add Goal
        </button>
      </div>

      {/* Goal Statistics */}
      <section>
        <SectionLabel>Goal Statistics</SectionLabel>
        <div className="grid grid-cols-4 gap-2">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Success" value={stats.success} colorVar="rgb(var(--success))" />
          <StatCard label="Pending" value={stats.pending} colorVar="rgb(var(--pending))" />
          <StatCard label="Failed" value={stats.failed} colorVar="rgb(var(--failed))" />
        </div>
      </section>

      {/* Today's Goals */}
      <section>
        <SectionLabel>Today's Goals</SectionLabel>
        {todayGoals.length === 0 ? (
          <EmptyRow text="No goals scheduled for today." />
        ) : (
          <div className="flex flex-col gap-2">
            {todayGoals.map((g) => (
              <GoalRow key={g.id} goal={g} onCycleStatus={handleCycleStatus} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Goals */}
      <section>
        <SectionLabel>Upcoming Goals</SectionLabel>
        {upcomingGoals.length === 0 ? (
          <EmptyRow text="Nothing upcoming yet." />
        ) : (
          <div className="flex flex-col gap-2">
            {upcomingGoals.map((g) => (
              <GoalRow key={g.id} goal={g} onCycleStatus={handleCycleStatus} />
            ))}
          </div>
        )}
      </section>

      {/* Recent Notes */}
      <section>
        <SectionLabel>Recent Notes</SectionLabel>
        {recentNotes.length === 0 ? (
          <EmptyRow text="No notes yet." />
        ) : (
          <div className="flex flex-col gap-2">
            {recentNotes.map((n) => (
              <NoteRow key={n.id} note={n} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-inkMuted">
      {children}
    </h3>
  );
}

function EmptyRow({ text }) {
  return (
    <div className="rounded-2xl border border-dashed border-border px-3 py-4 text-center text-[12px] text-inkMuted">
      {text}
    </div>
  );
}
