// Canonical enums for Goal Management (Priority / Status) so every feature
// (Dashboard, Calendar, Analytics) references the same source of truth
// instead of re-typing string literals.

export const PRIORITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high"
};

export const STATUS = {
  PENDING: "pending",
  SUCCESS: "success",
  FAILED: "failed"
};

// Hex mirrors of the CSS variables in src/styles/index.css.
// Chart.js and inline SVG can't read CSS custom properties reliably inside
// a popup that toggles dark mode, so status colors are duplicated here
// deliberately. If you change a status color, update BOTH places.
export const STATUS_COLORS = {
  [STATUS.SUCCESS]: "#3E9B6F",
  [STATUS.PENDING]: "#E0A934",
  [STATUS.FAILED]: "#D65C54"
};

export const PRIORITY_LABELS = {
  [PRIORITY.LOW]: "Low",
  [PRIORITY.MEDIUM]: "Medium",
  [PRIORITY.HIGH]: "High"
};

export const STATUS_LABELS = {
  [STATUS.PENDING]: "Pending",
  [STATUS.SUCCESS]: "Success",
  [STATUS.FAILED]: "Failed"
};

export const TRACKED_PLATFORMS = [
  { key: "facebook", label: "Facebook", matchHosts: ["facebook.com"] },
  { key: "youtube", label: "YouTube", matchHosts: ["youtube.com"] },
  { key: "instagram", label: "Instagram", matchHosts: ["instagram.com"] },
  { key: "linkedin", label: "LinkedIn", matchHosts: ["linkedin.com"] },
  { key: "github", label: "GitHub", matchHosts: ["github.com"] },
  { key: "twitter", label: "Twitter / X", matchHosts: ["twitter.com", "x.com"] },
  { key: "reddit", label: "Reddit", matchHosts: ["reddit.com"] }
];

// Canvas-based renderers (Chart.js) can't resolve `var(--x)` the way a
// styled DOM element can - fillStyle strings are parsed as plain CSS
// colors with no cascade/variable context. This reads the *computed*
// value of a CSS custom property (our vars store "R G B" triplets, see
// styles/index.css) and returns a real rgb() string Chart.js can use.
export function cssVar(name, fallback = "0 0 0") {
  if (typeof window === "undefined") return `rgb(${fallback})`;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return `rgb(${value || fallback})`;
}
