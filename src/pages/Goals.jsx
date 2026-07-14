import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { getGoals, updateGoal } from "../services/goals.js";
import { on } from "../utils/eventBus.js";
import { STATUS, STATUS_LABELS, STATUS_COLORS } from "../utils/constants.js";
import GoalRow from "../components/GoalRow.jsx";
import QuickAddGoalModal from "../components/QuickAddGoalModal.jsx";

const FILTERS = [{ key: "all", label: "All" }, ...Object.values(STATUS).map((s) => ({
  key: s,
  label: STATUS_LABELS[s]
}))];

export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingGoal, setEditingGoal] = useState(null);
  const [creating, setCreating] = useState(false);

  const refresh = useCallback(async () => {
    const all = await getGoals();
    setGoals(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    return on("goals:changed", refresh);
  }, [refresh]);

  const visibleGoals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return goals
      .filter((g) => statusFilter === "all" || g.status === statusFilter)
      .filter((g) => !q || g.title.toLowerCase().includes(q))
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [goals, search, statusFilter]);

  const handleCycleStatus = (id, status) => updateGoal(id, { status });

  return (
    <div className="relative flex h-full flex-col">
      <div className="flex flex-col gap-2.5 border-b border-border px-4 py-3">
        <div className="relative">
          <Search
            size={14}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-inkMuted"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search goals..."
            className="w-full rounded-xl border border-border bg-bg py-1.5 pl-8 pr-3 text-[12.5px] text-ink outline-none focus:border-primary"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {FILTERS.map(({ key, label }) => {
            const active = statusFilter === key;
            const color = key === "all" ? null : STATUS_COLORS[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setStatusFilter(key)}
                className="shrink-0 rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition-colors"
                style={
                  active
                    ? {
                        borderColor: color || "rgb(var(--primary))",
                        backgroundColor: color ? `${color}1A` : "rgb(var(--primary-soft))",
                        color: color || "rgb(var(--primary))"
                      }
                    : { borderColor: "rgb(var(--border))", color: "rgb(var(--ink-muted))" }
                }
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {loading ? (
          <p className="text-center text-xs text-inkMuted">Loading...</p>
        ) : visibleGoals.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border px-3 py-6 text-center text-[12px] text-inkMuted">
            {goals.length === 0
              ? "No goals yet. Tap the + button to create your first one."
              : "No goals match your search/filter."}
          </div>
        ) : (
          <div className="flex flex-col gap-2 pb-16">
            {visibleGoals.map((g) => (
              <GoalRow
                key={g.id}
                goal={g}
                onCycleStatus={handleCycleStatus}
                onClick={() => setEditingGoal(g)}
              />
            ))}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={() => setCreating(true)}
        title="Add goal"
        className="absolute bottom-4 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-soft active:scale-95"
      >
        <Plus size={20} strokeWidth={2.5} />
      </button>

      <QuickAddGoalModal
        open={Boolean(editingGoal)}
        goal={editingGoal}
        onClose={() => setEditingGoal(null)}
      />
      <QuickAddGoalModal open={creating} onClose={() => setCreating(false)} />
    </div>
  );
}
