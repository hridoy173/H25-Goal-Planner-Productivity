import dayjs from "dayjs";

// Canonical date format used everywhere goals/notes touch storage:
// plain "YYYY-MM-DD" strings, timezone-free, so a goal's date never shifts
// depending on the user's clock or DST.
export const DATE_FORMAT = "YYYY-MM-DD";

export const today = () => dayjs().format(DATE_FORMAT);

export const isToday = (dateStr) => dateStr === today();

export const isBetweenInclusive = (dateStr, startStr, endStr) => {
  const d = dayjs(dateStr);
  return (
    (d.isSame(startStr, "day") || d.isAfter(startStr, "day")) &&
    (d.isSame(endStr, "day") || d.isBefore(endStr, "day"))
  );
};

export const formatDisplay = (dateStr) => dayjs(dateStr).format("MMM D, YYYY");

export const formatDisplayShort = (dateStr) => dayjs(dateStr).format("MMM D");
