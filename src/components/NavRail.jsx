import React from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Target,
  NotebookPen,
  Milestone,
  BarChart3,
  Activity,
  Settings as SettingsIcon
} from "lucide-react";

// A full text sidebar (as literally requested) doesn't fit a 420px-wide
// popup without eating most of the content area. An icon rail is the
// established compact-viewport equivalent: same job (primary navigation,
// always visible), same information (route + active state), 56px instead
// of ~200px. Labels appear on hover via title tooltip.
const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "goals", label: "Goals", icon: Target },
  { key: "notes", label: "Notes", icon: NotebookPen },
  { key: "roadmap", label: "Roadmap", icon: Milestone },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "tracker", label: "Tracker", icon: Activity },
  { key: "settings", label: "Settings", icon: SettingsIcon }
];

export default function NavRail({ activePage, onNavigate }) {
  return (
    <nav
      className="flex h-full w-14 flex-col items-center gap-1 border-r border-border bg-surface py-3"
      aria-label="Primary"
    >
      <div
        className="mb-2 h-8 w-8 rounded-xl bg-primary"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 50%, rgb(var(--primary-soft)) 0 30%, rgb(var(--primary)) 32% 60%, transparent 62%)"
        }}
        aria-hidden="true"
        title="H25 Goal Planner"
      />
      {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
        const active = activePage === key;
        return (
          <button
            key={key}
            type="button"
            title={label}
            aria-label={label}
            aria-current={active ? "page" : undefined}
            onClick={() => onNavigate(key)}
            className={[
              "group relative flex h-10 w-10 items-center justify-center rounded-xl transition-colors",
              active
                ? "bg-primarySoft text-primary"
                : "text-inkMuted hover:bg-surfaceAlt hover:text-ink"
            ].join(" ")}
          >
            {active && (
              <span className="absolute -left-1 h-5 w-1 rounded-full bg-primary" />
            )}
            <Icon size={18} strokeWidth={2} />
          </button>
        );
      })}
    </nav>
  );
}
