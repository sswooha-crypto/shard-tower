/**
 * telemetry.js — Built-in Phase 3 Fun-Gate Funnel Telemetry (Offline-First!)
 * Tracks exact timestamps for: session_start, starter_picked, first_enhance,
 * first_hunt_enter, first_floor_clear, shatter_event, cashout_vs_push.
 * Lets us measure the 47% first-hunt drop-off scientifically!
 */

const TELEMETRY_KEY = 'moonlight_forge_v1_telemetry';

export function recordEvent(name, detail = {}) {
  try {
    const log = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || '[]');
    log.push({ t: Date.now(), e: name, d: detail });
    if (log.length > 200) log.splice(0, log.length - 200);
    localStorage.setItem(TELEMETRY_KEY, JSON.stringify(log));
  } catch { /* ignore */ }
}

export function getFunnelSummary() {
  try {
    const log = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || '[]');
    const first = (ev) => log.find(x => x.e === ev)?.t || null;
    const t0 = first('session_start');
    const secTo = (ev) => {
      const t = first(ev);
      return (t0 && t) ? +((t - t0) / 1000).toFixed(1) : null;
    };
    return {
      events: log.length,
      secToStarter: secTo('starter_picked'),
      secToFirstEnhance: secTo('first_enhance'),
      secToFirstHunt: secTo('first_hunt_enter'),
      secToFirstClear: secTo('first_floor_clear'),
    };
  } catch {
    return { events: 0 };
  }
}
