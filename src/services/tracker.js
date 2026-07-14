import dayjs from "dayjs";
import { TRACKED_PLATFORMS } from "../utils/constants.js";

/**
 * tracker.js
 * ----------
 * IMPORTANT LIMITATION (by design, per spec: "Use Chrome History API only"):
 * chrome.history records WHEN a page was visited, not how long you stayed
 * on it - there's no session-duration field. To estimate time-on-site
 * without asking for extra permissions (tabs, idle, webNavigation), this
 * builds a single chronological timeline of every visit across every
 * tracked site for the day, then treats the gap until the *next* visit
 * (to any site) as the time spent on the current one.
 *
 * That heuristic breaks down if you leave a tab open and walk away, so
 * every gap is capped at MAX_GAP_MINUTES - anything longer is assumed to
 * be idle/away time, not active browsing, and is dropped rather than
 * attributed to whatever site happened to be open. This means totals are
 * a reasonable estimate of active engagement, not a precise stopwatch -
 * the UI says so explicitly rather than implying more precision than a
 * history-only approach can actually deliver.
 */

const MAX_GAP_MINUTES = 20;
const TAIL_VISIT_MINUTES = 1; // credit for the very last visit of the day (no "next" to measure against)

function hasChromeHistory() {
  return typeof chrome !== "undefined" && chrome.history;
}

function matchPlatform(url) {
  let hostname;
  try {
    hostname = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
  return TRACKED_PLATFORMS.find((p) => p.matchHosts.some((h) => hostname === h || hostname.endsWith(`.${h}`))) || null;
}

function historySearch(query) {
  return new Promise((resolve, reject) => {
    chrome.history.search(query, (results) => {
      if (chrome.runtime.lastError) return reject(chrome.runtime.lastError);
      resolve(results);
    });
  });
}

function historyGetVisits(details) {
  return new Promise((resolve, reject) => {
    chrome.history.getVisits(details, (results) => {
      if (chrome.runtime.lastError) return reject(chrome.runtime.lastError);
      resolve(results);
    });
  });
}

/**
 * Returns { platformKey: minutes } for the given day (defaults to today),
 * plus totalMinutes across all tracked platforms.
 */
export async function getUsageForDay(dateStr = dayjs().format("YYYY-MM-DD")) {
  if (!hasChromeHistory()) {
    return { byPlatform: {}, totalMinutes: 0, unavailable: true };
  }

  const startTime = dayjs(dateStr).startOf("day").valueOf();
  const endTime = dayjs(dateStr).endOf("day").valueOf();

  // 1. Find every history item (unique URL) touched in this window.
  const items = await historySearch({ text: "", startTime, endTime, maxResults: 5000 });

  // Only bother expanding visits for URLs that actually match a tracked
  // platform - no point fetching visit detail for unrelated browsing.
  const trackedItems = items.filter((item) => matchPlatform(item.url));

  // 2. Expand each into its individual visit timestamps within the window.
  const visitLists = await Promise.all(
    trackedItems.map((item) =>
      historyGetVisits({ url: item.url }).then((visits) =>
        visits
          .filter((v) => v.visitTime >= startTime && v.visitTime <= endTime)
          .map((v) => ({ time: v.visitTime, platform: matchPlatform(item.url).key }))
      )
    )
  );

  const timeline = visitLists.flat().sort((a, b) => a.time - b.time);

  // 3. Walk the timeline; each visit's "duration" is the gap to the next
  //    visit (any site), capped so idle time isn't misattributed.
  const byPlatform = {};
  for (const p of TRACKED_PLATFORMS) byPlatform[p.key] = 0;

  for (let i = 0; i < timeline.length; i++) {
    const current = timeline[i];
    const next = timeline[i + 1];
    const gapMinutes = next
      ? Math.min((next.time - current.time) / 60000, MAX_GAP_MINUTES)
      : TAIL_VISIT_MINUTES;
    byPlatform[current.platform] += gapMinutes;
  }

  const totalMinutes = Object.values(byPlatform).reduce((sum, m) => sum + m, 0);

  return { byPlatform, totalMinutes, unavailable: false };
}
