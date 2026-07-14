# H25 Goal Planner & Productivity Extension

All 9 phases are complete. Every feature in the original spec is
implemented and working locally via chrome.storage.local.

## Setup

```bash
npm install
npm run build
```

This produces `dist/` containing `index.html`, `background.js`, the popup
JS/CSS bundle, `manifest.json`, and `icons/`.

## Load into Chrome

1. Go to `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `dist/` folder

## Dev loop

`npm run dev` runs a normal Vite dev server for fast iteration on layout and
styling in a regular browser tab (chrome.storage.local automatically falls
back to an in-memory store outside the extension, see `src/services/storage.js`).
For testing real chrome.* APIs (history, notifications, alarms), you need to
`npm run build` and reload the unpacked extension.

## Status

- [x] Vite + React + Tailwind + MV3 build pipeline
- [x] Design tokens (colors, type, radius, shadow) as CSS variables
- [x] Icon-rail navigation + top bar + dark mode (persisted)
- [x] Storage engine (`src/services/storage.js`) + settings service
- [x] Goals service (CRUD + today/upcoming/stats queries)
- [x] Notes service (CRUD + recent notes query)
- [x] Dashboard (stats, today's goals, upcoming goals, recent notes, quick add)
- [x] Calendar (FullCalendar month view, goal title chips by status, notes count, click-a-date detail sheet)
- [x] Goals (search, status filter, tap-to-edit, delete, FAB to create)
- [x] Notes (grouped by date, search, tap-to-edit, delete, FAB to create)
- [x] Roadmap (ordered checklists, progress bar, reorder/toggle/delete steps, rename/delete roadmap)
- [x] Analytics (daily/weekly/monthly stacked bar chart + stat summary)
- [x] Social Media Tracker (estimated daily time per platform via chrome.history, day navigation)
- [x] Settings (dark mode, notification toggle wired to background alarm, backup/import/reset JSON)
