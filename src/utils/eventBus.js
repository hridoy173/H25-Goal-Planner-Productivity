/**
 * eventBus.js
 * -----------
 * A minimal in-popup event bus built on the native EventTarget.
 * Used so that e.g. the Goals page (built in a later phase) can create a
 * goal and have the Dashboard's "Today's Goals" list update immediately,
 * without lifting all goal state into App.jsx or wiring prop callbacks
 * through every page.
 *
 * Events used so far:
 *  - "goals:changed"    -> emitted by services/goals.js after any write
 *  - "notes:changed"    -> emitted by services/notes.js after any write
 *  - "ui:quickadd:open" -> emitted by any "+ Add Goal" button, handled in App.jsx
 */

const bus = new EventTarget();

export function emit(eventName, detail) {
  bus.dispatchEvent(new CustomEvent(eventName, { detail }));
}

export function on(eventName, handler) {
  const listener = (e) => handler(e.detail);
  bus.addEventListener(eventName, listener);
  return () => bus.removeEventListener(eventName, listener);
}
