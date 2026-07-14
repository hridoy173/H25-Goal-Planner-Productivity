import React from "react";

export default function ProgressBar({ percent, colorVar = "rgb(var(--primary))" }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surfaceAlt">
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${percent}%`, backgroundColor: colorVar }}
      />
    </div>
  );
}
