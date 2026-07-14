import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from "chart.js";
import { getGoals, getGoalStats } from "../services/goals.js";
import { on } from "../utils/eventBus.js";
import { getDailyBuckets, getWeeklyBuckets, getMonthlyBuckets } from "../utils/analytics.js";
import { STATUS_COLORS, cssVar } from "../utils/constants.js";
import { useTheme } from "../context/ThemeContext.jsx";
import StatCard from "../components/StatCard.jsx";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const PERIODS = [
  { key: "daily", label: "Daily" },
  { key: "weekly", label: "Weekly" },
  { key: "monthly", label: "Monthly" }
];

const BUCKET_FN = {
  daily: (goals) => getDailyBuckets(goals, 7),
  weekly: (goals) => getWeeklyBuckets(goals, 6),
  monthly: (goals) => getMonthlyBuckets(goals, 6)
};

export default function Analytics() {
  const { darkMode } = useTheme();
  const [goals, setGoals] = useState([]);
  const [stats, setStats] = useState({ total: 0, success: 0, pending: 0, failed: 0 });
  const [period, setPeriod] = useState("daily");
  const [loading, setLoading] = useState(true);

  // Chart.js draws to <canvas>, which can't resolve CSS var() itself, so
  // we resolve the actual computed colors here and recompute whenever
  // dark mode flips (the CSS variables themselves change value then).
  const mutedColor = useMemo(() => cssVar("--ink-muted", "108 115 122"), [darkMode]);
  const borderColor = useMemo(() => cssVar("--border", "224 221 214"), [darkMode]);

  const refresh = useCallback(async () => {
    const [g, s] = await Promise.all([getGoals(), getGoalStats()]);
    setGoals(g);
    setStats(s);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
    return on("goals:changed", refresh);
  }, [refresh]);

  const bucketed = useMemo(() => BUCKET_FN[period](goals), [goals, period]);

  const barData = {
    labels: bucketed.labels,
    datasets: [
      {
        label: "Success",
        data: bucketed.success,
        backgroundColor: STATUS_COLORS.success,
        borderRadius: 4,
        maxBarThickness: 14
      },
      {
        label: "Pending",
        data: bucketed.pending,
        backgroundColor: STATUS_COLORS.pending,
        borderRadius: 4,
        maxBarThickness: 14
      },
      {
        label: "Failed",
        data: bucketed.failed,
        backgroundColor: STATUS_COLORS.failed,
        borderRadius: 4,
        maxBarThickness: 14
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: {
        stacked: true,
        ticks: { font: { size: 9 }, color: mutedColor },
        grid: { display: false }
      },
      y: {
        stacked: true,
        beginAtZero: true,
        ticks: { font: { size: 9 }, precision: 0, color: mutedColor },
        grid: { color: borderColor }
      }
    }
  };

  const doughnutData = {
    labels: ["Success", "Pending", "Failed"],
    datasets: [
      {
        data: [stats.success, stats.pending, stats.failed],
        backgroundColor: [STATUS_COLORS.success, STATUS_COLORS.pending, STATUS_COLORS.failed],
        borderWidth: 0
      }
    ]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "68%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { boxWidth: 8, font: { size: 10 }, color: mutedColor, padding: 10 }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-inkMuted">
        Loading...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 px-4 py-4">
      <section>
        <SectionLabel>Overview</SectionLabel>
        <div className="grid grid-cols-4 gap-2">
          <StatCard label="Total" value={stats.total} />
          <StatCard label="Success" value={stats.success} colorVar="rgb(var(--success))" />
          <StatCard label="Pending" value={stats.pending} colorVar="rgb(var(--pending))" />
          <StatCard label="Failed" value={stats.failed} colorVar="rgb(var(--failed))" />
        </div>
      </section>

      {stats.total === 0 ? (
        <div className="rounded-2xl border border-dashed border-border px-3 py-8 text-center text-[12px] text-inkMuted">
          No goals yet, so there's nothing to chart. Create a few goals and
          check back here.
        </div>
      ) : (
        <>
          <section>
            <div className="mb-2 flex items-center justify-between">
              <SectionLabel>Goals Over Time</SectionLabel>
              <div className="flex gap-1">
                {PERIODS.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPeriod(key)}
                    className={[
                      "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                      period === key
                        ? "border-primary bg-primarySoft text-primary"
                        : "border-border text-inkMuted"
                    ].join(" ")}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-3 shadow-soft">
              <div style={{ height: 160 }}>
                <Bar data={barData} options={barOptions} />
              </div>
            </div>
          </section>

          <section>
            <SectionLabel>Status Breakdown</SectionLabel>
            <div className="rounded-2xl border border-border bg-surface p-3 shadow-soft">
              <div style={{ height: 180 }}>
                <Doughnut data={doughnutData} options={doughnutOptions} />
              </div>
            </div>
          </section>
        </>
      )}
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
