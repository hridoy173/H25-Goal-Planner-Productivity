import dayjs from "dayjs";
import { DATE_FORMAT } from "./date.js";
import { STATUS } from "./constants.js";

/**
 * analytics.js
 * ------------
 * Goals are bucketed by their startDate (when they were scheduled to
 * begin), not by every day in their range - a goal spanning two weeks
 * should count once, at its start, rather than inflating every bucket
 * it passes through.
 */

function countGoalsInBuckets(goals, buckets) {
  const success = new Array(buckets.length).fill(0);
  const pending = new Array(buckets.length).fill(0);
  const failed = new Array(buckets.length).fill(0);

  goals.forEach((goal) => {
    const idx = buckets.findIndex((b) => b.matches(goal.startDate));
    if (idx === -1) return;
    if (goal.status === STATUS.SUCCESS) success[idx] += 1;
    else if (goal.status === STATUS.PENDING) pending[idx] += 1;
    else if (goal.status === STATUS.FAILED) failed[idx] += 1;
  });

  return { labels: buckets.map((b) => b.label), success, pending, failed };
}

export function getDailyBuckets(goals, days = 7) {
  const buckets = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = dayjs().subtract(i, "day");
    const key = d.format(DATE_FORMAT);
    buckets.push({ label: d.format("ddd"), matches: (dateStr) => dateStr === key });
  }
  return countGoalsInBuckets(goals, buckets);
}

export function getWeeklyBuckets(goals, weeks = 6) {
  const buckets = [];
  for (let i = weeks - 1; i >= 0; i -= 1) {
    const end = dayjs().subtract(i * 7, "day");
    const start = end.subtract(6, "day");
    buckets.push({
      label: start.format("MMM D"),
      matches: (dateStr) => {
        const d = dayjs(dateStr);
        return (
          (d.isSame(start, "day") || d.isAfter(start, "day")) &&
          (d.isSame(end, "day") || d.isBefore(end, "day"))
        );
      }
    });
  }
  return countGoalsInBuckets(goals, buckets);
}

export function getMonthlyBuckets(goals, months = 6) {
  const buckets = [];
  for (let i = months - 1; i >= 0; i -= 1) {
    const m = dayjs().subtract(i, "month");
    buckets.push({ label: m.format("MMM"), matches: (dateStr) => dayjs(dateStr).isSame(m, "month") });
  }
  return countGoalsInBuckets(goals, buckets);
}
