/**
 * background.js — MV3 service worker
 * -----------------------------------
 * Runs an hourly check; once per calendar day (guarded by
 * LAST_NOTIFIED_KEY, so it doesn't refire every hour), it looks at
 * today's pending goals and fires a single summary notification -
 * but only if Settings > "Daily Goal Reminders" is on.
 *
 * Reuses the same services as the popup UI (getSettings, getTodayGoals)
 * since they're plain chrome.storage.local wrappers with no DOM
 * dependency, so the exact same "what counts as today's goals" logic
 * runs here as in the Dashboard.
 *
 * Service workers are event-driven and can be killed by Chrome when idle,
 * so no state is held here — everything persists through chrome.storage.local.
 */

import { getSettings, storageGet, storageSet } from "./services/storage.js";
import { getTodayGoals } from "./services/goals.js";
import { STATUS } from "./utils/constants.js";
import { today } from "./utils/date.js";

const DAILY_CHECK_ALARM = "h25-daily-check";
const LAST_NOTIFIED_KEY = "h25_last_notified_date";

chrome.runtime.onInstalled.addListener(() => {
  console.log("[H25] Extension installed.");
  chrome.alarms.create(DAILY_CHECK_ALARM, { periodInMinutes: 60 });
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === DAILY_CHECK_ALARM) {
    checkAndNotify();
  }
});

async function checkAndNotify() {
  const settings = await getSettings();
  if (!settings.notificationsEnabled) return;

  const todayStr = today();
  const lastNotified = await storageGet(LAST_NOTIFIED_KEY);
  if (lastNotified === todayStr) return; // already notified today

  const todayGoals = await getTodayGoals();
  const pending = todayGoals.filter((g) => g.status === STATUS.PENDING);
  if (pending.length === 0) return;

  chrome.notifications.create(`h25-daily-${Date.now()}`, {
    type: "basic",
    iconUrl: chrome.runtime.getURL("icons/icon128.png"),
    title: "H25 Goal Planner",
    message:
      pending.length === 1
        ? `You have 1 pending goal today: ${pending[0].title}`
        : `You have ${pending.length} pending goals today.`
  });

  await storageSet(LAST_NOTIFIED_KEY, todayStr);
}
