/**
 * telemetry.js — Offline-First Funnel Telemetry + First-Touch UTM Attribution + Optional GA4 Bridge (v9.26.3)
 * Tracks exact timestamps for: session_start, starter_picked, first_enhance,
 * first_hunt_enter, first_floor_clear, first_duel, enhance, duel_finish.
 */

const TELEMETRY_KEY = 'moonlight_forge_v1_telemetry';
const UTM_KEY = 'moonlight_forge_v1_utm';
const ONCE_KEY = 'moonlight_forge_v1_once';
const UTM_FUNNEL_KEY = 'moonlight_forge_utm_funnel_v1';
const FUNNEL_STAGES = [
  'session_start',
  'starter_picked',
  'first_enhance',
  'first_hunt_enter',
  'first_floor_clear',
  'first_boss_5f',
  'first_duel',
];

const cleanTag = (v) => String(v || '').replace(/[^a-zA-Z0-9가-힣_\-./]/g, '').slice(0, 40);

export function getAttribution() {
  try {
    const saved = JSON.parse(localStorage.getItem(UTM_KEY) || 'null');
    if (saved && typeof saved === 'object' && saved.source) {
      return {
        source: cleanTag(saved.source) || 'direct',
        medium: cleanTag(saved.medium),
        campaign: cleanTag(saved.campaign),
        content: cleanTag(saved.content),
        referrer: cleanTag(saved.referrer),
        landedAt: Number(saved.landedAt || 0),
      };
    }
  } catch { /* ignore */ }
  return { source: 'direct', medium: '', campaign: '', content: '', referrer: '', landedAt: 0 };
}

export function initAttribution() {
  try {
    const existing = JSON.parse(localStorage.getItem(UTM_KEY) || 'null');
    const sp = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
    const utmSource = cleanTag(sp.get('utm_source') || sp.get('ref'));
    const utmMedium = cleanTag(sp.get('utm_medium'));
    const utmCampaign = cleanTag(sp.get('utm_campaign'));
    const utmContent = cleanTag(sp.get('utm_content'));
    let refHost = '';
    try {
      if (typeof document !== 'undefined' && document.referrer) {
        refHost = cleanTag(new URL(document.referrer).hostname);
      }
    } catch { /* ignore */ }

    if (!existing || utmSource) {
      const attr = {
        source: utmSource || refHost || 'direct',
        medium: utmMedium || (refHost ? 'referral' : ''),
        campaign: utmCampaign,
        content: utmContent,
        referrer: refHost,
        landedAt: Date.now(),
      };
      localStorage.setItem(UTM_KEY, JSON.stringify(attr));
      return attr;
    }
    return getAttribution();
  } catch {
    return getAttribution();
  }
}

function _recordUtmStage(name, srcOverride = '') {
  if (!FUNNEL_STAGES.includes(name)) return;
  try {
    const attr = getAttribution();
    const src = cleanTag(srcOverride) || attr.source || 'direct';
    const map = JSON.parse(localStorage.getItem(UTM_FUNNEL_KEY) || '{}');
    const prev = (map && typeof map[src] === 'object' && map[src]) ? map[src] : {
      medium: attr.medium || '',
      campaign: attr.campaign || '',
      stages: {},
    };
    if (!prev.stages || typeof prev.stages !== 'object') prev.stages = {};
    if (!prev.stages[name]) prev.stages[name] = Date.now();
    if (!prev.medium && attr.medium) prev.medium = attr.medium;
    if (!prev.campaign && attr.campaign) prev.campaign = attr.campaign;
    map[src] = prev;
    const keys = Object.keys(map);
    if (keys.length > 20) delete map[keys[0]];
    localStorage.setItem(UTM_FUNNEL_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
}

export function recordEvent(name, detail = {}) {
  try {
    const attr = getAttribution();
    const src = cleanTag(detail.src) || attr.source || 'direct';
    const payload = { ...detail, src };
    const log = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || '[]');
    log.push({ t: Date.now(), e: name, d: payload });
    if (log.length > 200) log.splice(0, log.length - 200);
    localStorage.setItem(TELEMETRY_KEY, JSON.stringify(log));
    if (name === 'session_start') _recordUtmStage('session_start', src);
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, { ...payload, utm_source: src, utm_medium: attr.medium || '', utm_campaign: attr.campaign || '' });
    }
  } catch { /* ignore */ }
}

export function recordOnce(name, detail = {}) {
  try {
    const seen = JSON.parse(localStorage.getItem(ONCE_KEY) || '{}');
    if (seen[name]) return false;
    seen[name] = Date.now();
    localStorage.setItem(ONCE_KEY, JSON.stringify(seen));
    _recordUtmStage(name, detail.src || '');
    recordEvent(name, detail);
    return true;
  } catch {
    return false;
  }
}

export function getFunnelSummary() {
  try {
    const log = JSON.parse(localStorage.getItem(TELEMETRY_KEY) || '[]');
    const seen = JSON.parse(localStorage.getItem(ONCE_KEY) || '{}');
    const bySource = JSON.parse(localStorage.getItem(UTM_FUNNEL_KEY) || '{}');
    const attr = getAttribution();
    const first = (ev) => log.find(x => x.e === ev)?.t || seen[ev] || null;
    const t0 = first('session_start');
    const secTo = (ev) => {
      const t = first(ev);
      return (t0 && t) ? +((t - t0) / 1000).toFixed(1) : null;
    };
    const stages = {};
    for (const s of FUNNEL_STAGES) stages[s] = !!first(s);
    return {
      sessionId: String(t0 || 0),
      source: attr.source || 'direct',
      events: log.length,
      eventsCount: log.length,
      utm: { source: attr.source || 'direct', medium: attr.medium || '', campaign: attr.campaign || '' },
      secToStarter: secTo('starter_picked'),
      secToFirstEnhance: secTo('first_enhance'),
      secToFirstHunt: secTo('first_hunt_enter'),
      secToFirstClear: secTo('first_floor_clear'),
      secToFirstBoss5F: secTo('first_boss_5f'),
      secToFirstDuel: secTo('first_duel'),
      stages,
      bySource: (bySource && typeof bySource === 'object') ? bySource : {},
    };
  } catch {
    const attr = getAttribution();
    return { events: 0, eventsCount: 0, source: attr.source || 'direct', utm: { source: attr.source || 'direct', medium: attr.medium || '', campaign: attr.campaign || '' }, stages: {}, bySource: {} };
  }
}
