// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: deep-brown; icon-glyph: chart-pie;

/*
 * Claude Usage Widget — for Scriptable on iPhone / iPad
 * ------------------------------------------------------
 * Shows your Claude usage on the Home Screen and Lock Screen:
 *
 *   • claude.ai subscription limits (Pro / Max): the 5-hour session window,
 *     the weekly limit and per-model weekly limits, with reset countdowns.
 *   • Claude API spend (optional, needs an Admin API key): month-to-date
 *     cost, a 14-day bar chart, the last 7 days of tokens and a budget gauge.
 *
 * Setup: run the script inside the Scriptable app and follow the menu.
 * Widget parameter (long-press the widget → Edit Widget → Parameter):
 *   (empty) | "session" | "week" | "api"
 *
 * https://github.com/olemartin93/claude-usage-widget
 */

const VERSION = "1.0.0";

// ─── Settings you may want to change ────────────────────────────────────────
const SETTINGS = {
  language: "auto", // "auto" | "no" | "en"
  refreshMinutes: 10, // iOS decides the real interval; this is the minimum
  historyHours: 24, // how much session history the sparkline shows
  apiChartDays: 14, // number of bars in the API cost chart
  tapUrl: "https://claude.ai/settings/usage",
};

const KEYS = {
  sessionKey: "claude-usage-widget.sessionKey",
  orgId: "claude-usage-widget.orgId",
  adminKey: "claude-usage-widget.adminKey",
  budget: "claude-usage-widget.monthlyBudgetUSD",
  demo: "claude-usage-widget.demo",
};

// ─── Theme ──────────────────────────────────────────────────────────────────
// Gradients are [start, end]: the ring/bar starts dark and ends bright.
const THEME = {
  bgTop: "#2A1A13",
  bgBottom: "#0B0807",
  glowWarm: "#D97757",
  glowCool: "#6D4AFF",
  accent: "#E8865F",
  text: "#FBF4EE",
  textDim: "#C9B8AC",
  textFaint: "#8A776B",
  session: ["#C15F3C", "#FFB896"],
  week: ["#6D4AFF", "#C9BBFF"],
  model: ["#0E8FC7", "#8FE0FF"],
  api: ["#0F9F6E", "#8EF0C6"],
  warn: ["#D98A06", "#FFE08A"],
  danger: ["#D62828", "#FF9A8F"],
};

// ─── Strings ────────────────────────────────────────────────────────────────
const STRINGS = {
  no: {
    title: "Claude",
    usage: "Claude-bruk",
    session: "Økt",
    sessionLong: "5-timers økt",
    week: "Uke",
    weekLong: "Ukegrense",
    resetsIn: "nullstilles om",
    resets: "nullstilles",
    notStarted: "ikke startet",
    now: "nå",
    models: "Modeller · uke",
    history: "Økt · siste 24 t",
    collecting: "Samler data …",
    api: "API",
    apiSpend: "API-forbruk",
    thisMonth: "denne mnd",
    yesterday: "I går",
    budgetOf: "av",
    tokens7d: "tokens · 7 d",
    dataAt: "per",
    budget: "Budsjett",
    lastDays: "Siste {n} dager",
    demo: "DEMO",
    offline: "frakoblet",
    noData: "Ingen data",
    setupHint: "Trykk for å sette opp i Scriptable",
    days: ["søn", "man", "tir", "ons", "tor", "fre", "lør"],
    d: "d",
    h: "t",
    m: "m",
    menuTitle: "Claude Usage Widget",
    menuMsg: "Velg hva du vil gjøre.",
    previewSmall: "Forhåndsvis: liten",
    previewMedium: "Forhåndsvis: medium",
    previewLarge: "Forhåndsvis: stor",
    previewCircular: "Forhåndsvis: låseskjerm (sirkel)",
    previewRect: "Forhåndsvis: låseskjerm (rektangel)",
    previewInline: "Forhåndsvis: låseskjerm (linje)",
    setSession: "claude.ai-innlogging (sessionKey)",
    setAdmin: "Admin API-nøkkel (API-kostnader)",
    setBudget: "Månedlig API-budsjett",
    toggleDemo: "Demo-modus",
    reset: "Slett lagrede data og nøkler",
    on: "på",
    off: "av",
    set: "✓",
    unset: "–",
    cancel: "Avbryt",
    save: "Lagre",
    remove: "Fjern",
    ok: "OK",
    sessionHelp:
      "Logg inn på claude.ai i en nettleser på datamaskinen. Åpne utviklerverktøy → Application/Storage → Cookies → https://claude.ai og kopier verdien til «sessionKey» (starter med sk-ant-sid…).\n\nNøkkelen lagres kun i iOS-nøkkelringen på denne enheten.",
    adminHelp:
      "Opprett en Admin API-nøkkel i Claude Console (Settings → Admin keys). Den starter med sk-ant-admin…\n\nBrukes kun til å lese kostnader. Lagres i iOS-nøkkelringen.",
    budgetHelp: "Månedlig budsjett i USD (f.eks. 100). La stå tomt for å fjerne.",
    testing: "Tester tilkoblingen …",
    connected: "Tilkoblet",
    failed: "Feil",
    resetDone: "Alt er slettet.",
  },
  en: {
    title: "Claude",
    usage: "Claude usage",
    session: "Session",
    sessionLong: "5-hour session",
    week: "Week",
    weekLong: "Weekly limit",
    resetsIn: "resets in",
    resets: "resets",
    notStarted: "not started",
    now: "now",
    models: "Models · week",
    history: "Session · last 24 h",
    collecting: "Collecting data …",
    api: "API",
    apiSpend: "API spend",
    thisMonth: "this month",
    yesterday: "Yesterday",
    budgetOf: "of",
    tokens7d: "tokens · 7 d",
    dataAt: "as of",
    budget: "Budget",
    lastDays: "Last {n} days",
    demo: "DEMO",
    offline: "offline",
    noData: "No data",
    setupHint: "Tap to set up in Scriptable",
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    d: "d",
    h: "h",
    m: "m",
    menuTitle: "Claude Usage Widget",
    menuMsg: "What would you like to do?",
    previewSmall: "Preview: small",
    previewMedium: "Preview: medium",
    previewLarge: "Preview: large",
    previewCircular: "Preview: Lock Screen (circular)",
    previewRect: "Preview: Lock Screen (rectangular)",
    previewInline: "Preview: Lock Screen (inline)",
    setSession: "claude.ai login (sessionKey)",
    setAdmin: "Admin API key (API costs)",
    setBudget: "Monthly API budget",
    toggleDemo: "Demo mode",
    reset: "Delete stored data and keys",
    on: "on",
    off: "off",
    set: "✓",
    unset: "–",
    cancel: "Cancel",
    save: "Save",
    remove: "Remove",
    ok: "OK",
    sessionHelp:
      "Log in to claude.ai in a desktop browser. Open developer tools → Application/Storage → Cookies → https://claude.ai and copy the value of “sessionKey” (starts with sk-ant-sid…).\n\nThe key is stored only in the iOS Keychain on this device.",
    adminHelp:
      "Create an Admin API key in the Claude Console (Settings → Admin keys). It starts with sk-ant-admin…\n\nOnly used to read costs. Stored in the iOS Keychain.",
    budgetHelp: "Monthly budget in USD (e.g. 100). Leave empty to remove.",
    testing: "Testing the connection …",
    connected: "Connected",
    failed: "Error",
    resetDone: "Everything was deleted.",
  },
};

function detectLanguage() {
  if (SETTINGS.language !== "auto") return SETTINGS.language;
  let code = "en";
  try {
    const langs = Device.preferredLanguages();
    code = (langs && langs[0]) || Device.language() || "en";
  } catch (e) {
    /* ignore */
  }
  return /^(nb|nn|no)/i.test(code) ? "no" : "en";
}
const T = STRINGS[detectLanguage()] || STRINGS.en;

// ─── Small helpers ──────────────────────────────────────────────────────────
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pad2 = (n) => String(n).padStart(2, "0");
const DAY_MS = 86400000;

function hexToRgb(hex) {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16));
}
function rgbToHex(rgb) {
  return "#" + rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
}
function mixHex(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return rgbToHex(A.map((v, i) => v + (B[i] - v) * t));
}
function col(hex, alpha = 1) {
  return new Color(hex, alpha);
}

/** Pick the gradient for a percentage: base colour, then amber ≥ 75 %, red ≥ 90 %. */
function levelColors(base, pct) {
  if (pct == null) return base;
  if (pct >= 90) return THEME.danger;
  if (pct >= 75) return THEME.warn;
  return base;
}

function fmtPct(p) {
  if (p == null || isNaN(p)) return "–";
  return `${Math.round(p)}%`;
}

function fmtDuration(ms) {
  if (ms == null) return "–";
  if (ms <= 60000) return T.now;
  const totalMin = Math.round(ms / 60000);
  const d = Math.floor(totalMin / 1440);
  const h = Math.floor((totalMin % 1440) / 60);
  const m = totalMin % 60;
  if (d > 0) return `${d}${T.d} ${h}${T.h}`;
  if (h > 0) return m ? `${h}${T.h} ${m}${T.m}` : `${h}${T.h}`;
  return `${m}${T.m}`;
}

function fmtClock(date) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

/** "in 2h 14m" for resets within a day, otherwise "Tue 09:00". */
function fmtReset(iso, { prefix = true } = {}) {
  if (!iso) return T.notStarted;
  const at = new Date(iso);
  const ms = at.getTime() - Date.now();
  if (ms < DAY_MS) return prefix ? `${T.resetsIn} ${fmtDuration(ms)}` : fmtDuration(ms);
  const when = `${T.days[at.getDay()]} ${fmtClock(at)}`;
  return prefix ? `${T.resets} ${when}` : when;
}

function fmtUSD(v) {
  if (v == null || isNaN(v)) return "–";
  if (v >= 10000) return `$${(v / 1000).toFixed(0)}k`;
  if (v >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  if (v >= 100) return `$${v.toFixed(0)}`;
  return `$${v.toFixed(2)}`;
}

function fmtTokens(n) {
  if (n == null || isNaN(n)) return "–";
  if (n >= 1e9) return `${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(0)}k`;
  return String(n);
}

function errMsg(e) {
  return (e && (e.message || String(e))) || "unknown error";
}

// ─── Storage ────────────────────────────────────────────────────────────────
const Store = {
  get(key) {
    return Keychain.contains(key) ? Keychain.get(key) : null;
  },
  set(key, value) {
    if (value == null || value === "") {
      if (Keychain.contains(key)) Keychain.remove(key);
    } else {
      Keychain.set(key, String(value));
    }
  },
};

const Files = {
  fm: FileManager.local(),
  dir() {
    const d = this.fm.joinPath(this.fm.documentsDirectory(), "claude-usage-widget");
    if (!this.fm.fileExists(d)) this.fm.createDirectory(d, true);
    return d;
  },
  path(name) {
    return this.fm.joinPath(this.dir(), name);
  },
  readJSON(name, fallback) {
    try {
      const p = this.path(name);
      if (!this.fm.fileExists(p)) return fallback;
      return JSON.parse(this.fm.readString(p));
    } catch (e) {
      return fallback;
    }
  },
  writeJSON(name, value) {
    try {
      this.fm.writeString(this.path(name), JSON.stringify(value));
    } catch (e) {
      /* a full disk should never break the widget */
    }
  },
  remove(name) {
    const p = this.path(name);
    if (this.fm.fileExists(p)) this.fm.remove(p);
  },
};

function getCredentials() {
  const budget = parseFloat(Store.get(KEYS.budget));
  return {
    sessionKey: Store.get(KEYS.sessionKey),
    adminKey: Store.get(KEYS.adminKey),
    budget: isFinite(budget) && budget > 0 ? budget : null,
    demo: Store.get(KEYS.demo) === "1",
  };
}

// ─── Networking ─────────────────────────────────────────────────────────────
async function httpJSON(url, headers) {
  const req = new Request(url);
  req.method = "GET";
  req.headers = headers;
  req.timeoutInterval = 20;
  let body;
  try {
    body = await req.loadString();
  } catch (e) {
    throw new Error(`network: ${errMsg(e)}`);
  }
  const status = req.response ? req.response.statusCode : 0;
  if (status && (status < 200 || status >= 300)) {
    let detail = "";
    try {
      const j = JSON.parse(body);
      detail = (j.error && (j.error.message || j.error.type)) || j.detail || "";
    } catch (e) {
      detail = /cloudflare|challenge/i.test(body || "") ? "Cloudflare" : "";
    }
    const err = new Error(`HTTP ${status}${detail ? ` – ${detail}` : ""}`);
    err.status = status;
    throw err;
  }
  try {
    return JSON.parse(body);
  } catch (e) {
    throw new Error("invalid JSON response");
  }
}

// claude.ai subscription limits (unofficial endpoint used by the claude.ai
// "Usage" settings page). Values are percentages 0–100.
const CLAUDE_AI = "https://claude.ai/api";

function claudeHeaders(sessionKey) {
  const key = sessionKey.replace(/^sessionKey=/, "").trim();
  return {
    Cookie: `sessionKey=${key}`,
    Accept: "application/json",
    "Content-Type": "application/json",
    "anthropic-client-platform": "web_claude_ai",
    "User-Agent":
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  };
}

function pickOrganization(orgs) {
  if (!Array.isArray(orgs) || orgs.length === 0) throw new Error("no organizations for this sessionKey");
  const caps = (o) => (Array.isArray(o.capabilities) ? o.capabilities : []);
  return (
    orgs.find((o) => caps(o).some((c) => /claude_(max|pro)/.test(c))) ||
    orgs.find((o) => caps(o).includes("chat")) ||
    orgs[0]
  );
}

function planName(org) {
  const caps = Array.isArray(org && org.capabilities) ? org.capabilities : [];
  if (caps.some((c) => /claude_max/.test(c))) return "Max";
  if (caps.some((c) => /claude_pro/.test(c))) return "Pro";
  if (caps.some((c) => /raven|team/.test(c))) return "Team";
  return null;
}

function parseWindow(w) {
  if (!w || typeof w.utilization !== "number") return null;
  return { pct: Math.max(0, w.utilization), resetsAt: w.resets_at || null };
}

function parseSubscriptionUsage(u) {
  const models = [];
  Object.keys(u || {}).forEach((k) => {
    const m = /^seven_day_(.+)$/.exec(k);
    // Only real model families (the response also carries product buckets
    // and internal code names).
    if (!m || !/^(opus|sonnet|haiku|fable|mythos)/.test(m[1])) return;
    const w = parseWindow(u[k]);
    if (!w) return;
    const name = m[1].replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    models.push({ name, ...w });
  });
  models.sort((a, b) => b.pct - a.pct);
  const session = parseWindow(u && u.five_hour);
  const week = parseWindow(u && u.seven_day);
  if (!session && !week) throw new Error("unexpected usage response");
  return { session, week, models };
}

async function fetchSubscription(sessionKey) {
  const headers = claudeHeaders(sessionKey);
  let orgId = Store.get(KEYS.orgId);
  let plan = Store.get(KEYS.orgId + ".plan");
  const lookupOrg = async () => {
    const org = pickOrganization(await httpJSON(`${CLAUDE_AI}/organizations`, headers));
    orgId = org.uuid;
    plan = planName(org) || "";
    Store.set(KEYS.orgId, orgId);
    Store.set(KEYS.orgId + ".plan", plan);
    return org;
  };
  if (!orgId) await lookupOrg();
  let usage;
  try {
    usage = await httpJSON(`${CLAUDE_AI}/organizations/${orgId}/usage`, headers);
  } catch (e) {
    if (e.status !== 403 && e.status !== 404) throw e;
    await lookupOrg(); // the cached organization may be stale
    usage = await httpJSON(`${CLAUDE_AI}/organizations/${orgId}/usage`, headers);
  }
  return { ...parseSubscriptionUsage(usage), plan: plan || null, fetchedAt: new Date().toISOString() };
}

// Claude API costs via the Usage and Cost Analytics API (Admin API key).
const ANALYTICS = "https://api.anthropic.com/v1/organizations/analytics";

function adminHeaders(adminKey) {
  return {
    "x-api-key": adminKey.trim(),
    "anthropic-version": "2026-10-21",
    "anthropic-beta": "analytics-usage-cost-2026-08-24",
    Accept: "application/json",
  };
}

function utcMidnight(d) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function qs(params) {
  return Object.keys(params)
    .map((k) => `${k}=${encodeURIComponent(params[k])}`)
    .join("&");
}

async function fetchApi(adminKey, budget) {
  const headers = adminHeaders(adminKey);
  const now = new Date();
  const today = utcMidnight(now);
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const chartStart = new Date(today.getTime() - (SETTINGS.apiChartDays - 1) * DAY_MS);
  const start = monthStart < chartStart ? monthStart : chartStart; // ≤ 31 days
  const tomorrow = new Date(today.getTime() + DAY_MS);

  const costUrl = (end) =>
    `${ANALYTICS}/cost?` +
    qs({
      starting_at: start.toISOString(),
      ending_at: end.toISOString(),
      time_bucket_width: "1d",
      order_by: "time",
      order: "asc",
      limit: 31,
    });

  // ending_at is rounded down to the bucket boundary, so ask for "tomorrow"
  // to include today's partial bucket; fall back to "now" if refused.
  let cost;
  try {
    cost = await httpJSON(costUrl(tomorrow), headers);
  } catch (e) {
    if (e.status !== 400) throw e;
    cost = await httpJSON(costUrl(now), headers);
  }

  const byDay = {};
  (cost.data || []).forEach((row) => {
    const key = (row.starting_at || "").slice(0, 10);
    const cents = parseFloat(row.cost && row.cost.amount);
    if (key && isFinite(cents)) byDay[key] = (byDay[key] || 0) + cents / 100;
  });

  const days = [];
  for (let i = SETTINGS.apiChartDays - 1; i >= 0; i--) {
    const d = new Date(today.getTime() - i * DAY_MS);
    const key = d.toISOString().slice(0, 10);
    days.push({ date: key, usd: byDay[key] || 0 });
  }
  const monthKey = monthStart.toISOString().slice(0, 10);
  const mtd = Object.keys(byDay)
    .filter((k) => k >= monthKey)
    .reduce((s, k) => s + byDay[k], 0);
  const yesterdayKey = new Date(today.getTime() - DAY_MS).toISOString().slice(0, 10);

  // Tokens over the last 7 days (one row, no grouping). Non-fatal.
  let tokens7d = null;
  try {
    const usage = await httpJSON(
      `${ANALYTICS}/usage?` + qs({ starting_at: new Date(today.getTime() - 7 * DAY_MS).toISOString() }),
      headers
    );
    tokens7d = (usage.data || []).reduce((s, r) => s + ((r.usage && r.usage.total_tokens) || 0), 0);
  } catch (e) {
    /* optional */
  }

  return {
    mtd,
    yesterday: byDay[yesterdayKey] || 0,
    days,
    tokens7d,
    budget: budget || null,
    refreshedAt: cost.data_refreshed_at || null,
    fetchedAt: new Date().toISOString(),
  };
}

// ─── History (for the sparkline) ────────────────────────────────────────────
function readHistory() {
  const cutoff = Date.now() - SETTINGS.historyHours * 3600000;
  return Files.readJSON("history.json", []).filter((p) => p && p.t >= cutoff);
}

function appendHistory(sub) {
  const hist = readHistory();
  const last = hist[hist.length - 1];
  const point = {
    t: Date.now(),
    s: sub.session ? sub.session.pct : null,
    w: sub.week ? sub.week.pct : null,
  };
  if (last && point.t - last.t < 120000) hist[hist.length - 1] = point;
  else hist.push(point);
  Files.writeJSON("history.json", hist);
  return hist;
}

// ─── Data loading ───────────────────────────────────────────────────────────
async function loadData() {
  const creds = getCredentials();
  if (creds.demo || (!creds.sessionKey && !creds.adminKey)) {
    return demoData({ unconfigured: !creds.demo });
  }

  const cache = Files.readJSON("cache.json", {});
  const data = { subscription: null, api: null, history: [], errors: [], stale: false, demo: false };
  const jobs = [];

  if (creds.sessionKey) {
    jobs.push(
      fetchSubscription(creds.sessionKey)
        .then((s) => {
          data.subscription = s;
        })
        .catch((e) => {
          data.errors.push(`claude.ai: ${errMsg(e)}`);
          if (cache.subscription) {
            data.subscription = cache.subscription;
            data.stale = true;
          }
        })
    );
  }
  if (creds.adminKey) {
    jobs.push(
      fetchApi(creds.adminKey, creds.budget)
        .then((a) => {
          data.api = a;
        })
        .catch((e) => {
          data.errors.push(`API: ${errMsg(e)}`);
          if (cache.api) {
            data.api = { ...cache.api, budget: creds.budget };
            data.stale = true;
          }
        })
    );
  }
  await Promise.all(jobs);

  data.history = data.subscription && !data.stale ? appendHistory(data.subscription) : readHistory();
  Files.writeJSON("cache.json", {
    subscription: data.subscription || cache.subscription || null,
    api: data.api || cache.api || null,
  });
  return data;
}

function demoData({ unconfigured }) {
  const now = Date.now();
  const iso = (ms) => new Date(now + ms).toISOString();
  // A plausible day: bursts of work that climb and reset every five hours.
  const history = [];
  for (let i = 72; i >= 0; i--) {
    const t = now - i * 20 * 60000;
    const phase = ((t / 3600000 + 1.3) % 5) / 5;
    const hour = new Date(t).getHours();
    const active = hour >= 8 && hour <= 23 ? 1 : 0.15;
    const s = clamp(phase * 70 * active + 6 * Math.sin(t / 2.1e6) + 4, 0, 100);
    history.push({ t, s, w: 12 + (72 - i) * 0.08 });
  }
  history[history.length - 1].s = 42;
  const days = [];
  const today = utcMidnight(new Date());
  const pattern = [2.1, 3.4, 1.2, 0.4, 4.8, 6.2, 3.9, 2.7, 5.4, 7.9, 3.3, 1.1, 4.6, 2.2];
  for (let i = SETTINGS.apiChartDays - 1; i >= 0; i--) {
    days.push({
      date: new Date(today.getTime() - i * DAY_MS).toISOString().slice(0, 10),
      usd: pattern[(SETTINGS.apiChartDays - 1 - i) % pattern.length],
    });
  }
  return {
    demo: true,
    unconfigured,
    stale: false,
    errors: [],
    history,
    subscription: {
      plan: "Max",
      session: { pct: 42, resetsAt: iso(2 * 3600000 + 14 * 60000) },
      week: { pct: 18, resetsAt: iso(3 * DAY_MS + 5 * 3600000) },
      models: [
        { name: "Opus", pct: 23, resetsAt: iso(3 * DAY_MS + 5 * 3600000) },
        { name: "Sonnet", pct: 9, resetsAt: iso(3 * DAY_MS + 5 * 3600000) },
      ],
      fetchedAt: new Date(now).toISOString(),
    },
    api: {
      mtd: 48.2,
      yesterday: 2.2,
      days,
      tokens7d: 38200000,
      budget: 100,
      refreshedAt: new Date(now - 3 * 3600000).toISOString(),
      fetchedAt: new Date(now).toISOString(),
    },
  };
}

// ─── Drawing primitives ─────────────────────────────────────────────────────
function makeCtx(w, h) {
  const ctx = new DrawContext();
  ctx.size = new Size(w, h);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  return ctx;
}

function arcPath(cx, cy, r, a0, a1) {
  const p = new Path();
  const steps = Math.max(2, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 90)));
  for (let i = 0; i <= steps; i++) {
    const a = a0 + (a1 - a0) * (i / steps);
    const pt = new Point(cx + r * Math.cos(a), cy + r * Math.sin(a));
    if (i === 0) p.move(pt);
    else p.addLine(pt);
  }
  return p;
}

function strokeArc(ctx, cx, cy, r, a0, a1, color, width) {
  ctx.addPath(arcPath(cx, cy, r, a0, a1));
  ctx.setStrokeColor(color);
  ctx.setLineWidth(width);
  ctx.strokePath();
}

function fillDot(ctx, x, y, d, color) {
  ctx.setFillColor(color);
  ctx.fillEllipse(new Rect(x - d / 2, y - d / 2, d, d));
}

function drawText(ctx, text, rect, font, color, align = "center") {
  ctx.setFont(font);
  ctx.setTextColor(color);
  if (align === "left") ctx.setTextAlignedLeft();
  else if (align === "right") ctx.setTextAlignedRight();
  else ctx.setTextAlignedCenter();
  ctx.drawTextInRect(text, rect);
}

/** An Activity-style ring: gradient sweep, soft glow, round caps, cap shadow. */
function drawRing(ctx, cx, cy, r, width, pct, colors, opts = {}) {
  strokeArc(ctx, cx, cy, r, 0, Math.PI * 2, opts.track || col("#FFFFFF", 0.08), width);
  if (pct == null || pct <= 0) return;
  const frac = clamp(pct / 100, 0.012, 1);
  const start = -Math.PI / 2;
  const sweep = Math.PI * 2 * frac;
  const end = start + sweep;

  if (opts.glow !== false) {
    for (let i = 3; i >= 1; i--) strokeArc(ctx, cx, cy, r, start, end, col(colors[1], 0.05), width + i * 3);
  }
  const segs = Math.max(1, Math.ceil(frac * 90));
  const step = sweep / segs;
  for (let i = 0; i < segs; i++) {
    const a0 = start + step * i;
    const a1 = Math.min(end, a0 + step * 1.25); // overlap hides seams
    strokeArc(ctx, cx, cy, r, a0, a1, col(mixHex(colors[0], colors[1], (i + 0.5) / segs)), width);
  }
  fillDot(ctx, cx + r * Math.cos(start), cy + r * Math.sin(start), width, col(colors[0]));
  const ex = cx + r * Math.cos(end);
  const ey = cy + r * Math.sin(end);
  if (opts.capShadow !== false && frac > 0.03) {
    const off = width * 0.2;
    fillDot(ctx, ex + Math.cos(end + Math.PI / 2) * off, ey + Math.sin(end + Math.PI / 2) * off, width, col("#000000", 0.3));
  }
  fillDot(ctx, ex, ey, width, col(colors[1]));
}

/**
 * Concentric rings, outermost first.
 * rings: [{ pct, colors, track? }]
 * center: { big, small?, bigColor?, smallColor? }
 */
function ringsImage(size, rings, center, opts = {}) {
  const ctx = makeCtx(size, size);
  const width = opts.width || size * (rings.length > 1 ? 0.088 : 0.11);
  const gap = width * 0.3;
  let r = size / 2 - width / 2 - (opts.glow === false ? 1 : width * 0.55);
  rings.forEach((ring) => {
    drawRing(ctx, size / 2, size / 2, r, width, ring.pct, ring.colors, {
      track: ring.track,
      glow: opts.glow,
      capShadow: opts.capShadow,
    });
    r -= width + gap;
  });
  if (center) {
    const inner = (r + width + gap - width / 2) * 2; // diameter inside the last ring
    const big = opts.bigSize || inner * 0.36;
    const small = opts.smallSize || Math.max(7, inner * 0.15);
    const totalH = big * 1.2 + (center.small ? small * 1.25 : 0);
    let y = size / 2 - totalH / 2;
    drawText(ctx, center.big, new Rect(0, y, size, big * 1.3), Font.heavyRoundedSystemFont(big), center.bigColor || col(THEME.text));
    y += big * 1.2;
    if (center.small) {
      drawText(ctx, center.small, new Rect(0, y, size, small * 1.4), Font.semiboldRoundedSystemFont(small), center.smallColor || col(THEME.textDim));
    }
  }
  return ctx.getImage();
}

/** A rounded progress bar with a gradient fill. */
function barImage(width, height, pct, colors, opts = {}) {
  const ctx = makeCtx(width, height);
  const r = height / 2;
  const track = new Path();
  track.addRoundedRect(new Rect(0, 0, width, height), r, r);
  ctx.addPath(track);
  ctx.setFillColor(opts.track || col("#FFFFFF", 0.1));
  ctx.fillPath();
  if (pct != null && pct > 0) {
    const fw = Math.max(height, width * clamp(pct / 100, 0, 1));
    const inner = fw - 2 * r;
    const slices = Math.max(1, Math.ceil(inner / 2));
    for (let i = 0; i < slices; i++) {
      const x = r + (inner * i) / slices;
      ctx.setFillColor(col(mixHex(colors[0], colors[1], (i + 0.5) / slices)));
      ctx.fillRect(new Rect(x, 0, inner / slices + 0.6, height));
    }
    fillDot(ctx, r, r, height, col(colors[0]));
    fillDot(ctx, fw - r, r, height, col(colors[1]));
  }
  return ctx.getImage();
}

/** Area sparkline of the session utilisation over the history window. */
function sparklineImage(width, height, history, colors, opts = {}) {
  const ctx = makeCtx(width, height);
  const now = Date.now();
  const t0 = now - SETTINGS.historyHours * 3600000;
  const pts = (history || []).filter((p) => p.s != null && p.t >= t0);
  const padTop = 3;
  const padBottom = 2;
  const h = height - padTop - padBottom;
  const yOf = (v) => padTop + h * (1 - clamp(v, 0, 100) / 100);
  const xOf = (t) => ((t - t0) / (now - t0)) * (width - 4) + 2;

  // grid: 50 % and 100 %
  [100, 50].forEach((v) => {
    const y = yOf(v);
    for (let x = 0; x < width; x += 6) {
      ctx.setFillColor(col("#FFFFFF", 0.1));
      ctx.fillRect(new Rect(x, y, 3, 0.75));
    }
  });
  const base = yOf(0);
  ctx.setFillColor(col("#FFFFFF", 0.14));
  ctx.fillRect(new Rect(0, base, width, 0.75));

  if (pts.length < 2) {
    drawText(ctx, opts.emptyText || T.collecting, new Rect(0, height / 2 - 7, width, 14), Font.mediumRoundedSystemFont(10), col(THEME.textFaint));
    return ctx.getImage();
  }

  const xy = pts.map((p) => ({ x: xOf(p.t), y: yOf(p.s) }));
  // Fake vertical gradient: horizontal bands with falling opacity.
  const bands = 14;
  for (let b = 0; b < bands; b++) {
    const ya = padTop + (h * b) / bands;
    const yb = padTop + (h * (b + 1)) / bands;
    const poly = new Path();
    poly.move(new Point(xy[0].x, yb));
    xy.forEach((p) => poly.addLine(new Point(p.x, clamp(p.y, ya, yb))));
    poly.addLine(new Point(xy[xy.length - 1].x, yb));
    poly.closeSubpath();
    ctx.addPath(poly);
    ctx.setFillColor(col(colors[1], 0.34 * (1 - b / bands) + 0.02));
    ctx.fillPath();
  }
  const line = () => {
    const p = new Path();
    p.move(new Point(xy[0].x, xy[0].y));
    xy.slice(1).forEach((q) => p.addLine(new Point(q.x, q.y)));
    return p;
  };
  ctx.addPath(line());
  ctx.setStrokeColor(col(colors[1], 0.25));
  ctx.setLineWidth(4);
  ctx.strokePath();
  ctx.addPath(line());
  ctx.setStrokeColor(col(colors[1]));
  ctx.setLineWidth(1.6);
  ctx.strokePath();
  const last = xy[xy.length - 1];
  fillDot(ctx, last.x, last.y, 9, col(colors[1], 0.25));
  fillDot(ctx, last.x, last.y, 5, col(THEME.text));
  return ctx.getImage();
}

/** Daily cost bars; the newest bar is highlighted. */
function costBarsImage(width, height, days, colors, opts = {}) {
  const ctx = makeCtx(width, height);
  const labelH = opts.labels ? 11 : 0;
  const chartH = height - labelH;
  const max = Math.max(0.01, ...days.map((d) => d.usd));
  const n = days.length;
  const gap = Math.max(2, width / n / 4);
  const bw = (width - gap * (n - 1)) / n;
  const r = Math.min(bw / 2, 3);
  days.forEach((d, i) => {
    const x = i * (bw + gap);
    if (!(d.usd > 0)) {
      const dash = new Path();
      dash.addRoundedRect(new Rect(x, chartH - 2, bw, 2), 1, 1);
      ctx.addPath(dash);
      ctx.setFillColor(col("#FFFFFF", 0.12));
      ctx.fillPath();
      return;
    }
    // Older bars are dimmed by mixing towards the background (opaque, so
    // the gradient slices below never show seams).
    const dim = i === n - 1 ? 0 : 0.35;
    const top = mixHex(colors[1], THEME.bgBottom, dim);
    const bottom = mixHex(colors[0], THEME.bgBottom, dim);
    const bh = Math.max(2 * r, (d.usd / max) * (chartH - 1));
    const y = chartH - bh;
    const cap = new Path();
    cap.addRoundedRect(new Rect(x, y, bw, 2 * r), r, r);
    ctx.addPath(cap);
    ctx.setFillColor(col(top));
    ctx.fillPath();
    const bodyH = bh - r;
    const slices = Math.max(1, Math.ceil(bodyH / 2));
    for (let s = 0; s < slices; s++) {
      ctx.setFillColor(col(mixHex(top, bottom, (s + 0.5) / slices)));
      ctx.fillRect(new Rect(x, y + r + (bodyH * s) / slices, bw, bodyH / slices + 0.5));
    }
  });
  if (opts.labels) {
    const f = Font.mediumRoundedSystemFont(8.5);
    const c = col(THEME.textFaint);
    const lbl = (d) => String(parseInt(d.date.slice(8, 10), 10));
    drawText(ctx, lbl(days[0]), new Rect(0, chartH + 1, 40, 10), f, c, "left");
    drawText(ctx, lbl(days[Math.floor(n / 2)]), new Rect(width / 2 - 20, chartH + 1, 40, 10), f, c, "center");
    drawText(ctx, lbl(days[n - 1]), new Rect(width - 40, chartH + 1, 40, 10), f, c, "right");
  }
  return ctx.getImage();
}

/** Dark warm background with two soft "aurora" glows. */
function backgroundImage(w, h) {
  const ctx = makeCtx(w, h);
  ctx.opaque = true;
  const bands = 48;
  for (let i = 0; i < bands; i++) {
    ctx.setFillColor(col(mixHex(THEME.bgTop, THEME.bgBottom, i / (bands - 1))));
    ctx.fillRect(new Rect(0, (h * i) / bands, w, h / bands + 1));
  }
  const glow = (cx, cy, radius, hex, strength) => {
    const steps = 26;
    for (let i = 0; i < steps; i++) {
      const rr = radius * (1 - i / steps);
      ctx.setFillColor(col(hex, strength / steps));
      ctx.fillEllipse(new Rect(cx - rr, cy - rr, rr * 2, rr * 2));
    }
  };
  glow(w * 0.92, -h * 0.05, Math.max(w, h) * 0.62, THEME.glowWarm, 0.42);
  glow(w * 0.05, h * 1.08, Math.max(w, h) * 0.5, THEME.glowCool, 0.2);
  return ctx.getImage();
}

// ─── Widget building blocks ─────────────────────────────────────────────────
function addText(stack, text, size, weight = "semibold", color = THEME.text, opts = {}) {
  const t = stack.addText(text);
  const fonts = {
    heavy: Font.heavyRoundedSystemFont,
    bold: Font.boldRoundedSystemFont,
    semibold: Font.semiboldRoundedSystemFont,
    medium: Font.mediumRoundedSystemFont,
    regular: Font.regularRoundedSystemFont,
  };
  t.font = (fonts[weight] || fonts.semibold)(size);
  t.textColor = typeof color === "string" ? col(color) : color;
  t.lineLimit = opts.lines || 1;
  if (opts.scale) t.minimumScaleFactor = opts.scale;
  if (opts.opacity != null) t.textOpacity = opts.opacity;
  return t;
}

function addImage(stack, img, w, h) {
  const i = stack.addImage(img);
  i.imageSize = new Size(w, h);
  return i;
}

function hstack(parent, spacing = 0) {
  const s = parent.addStack();
  s.layoutHorizontally();
  s.centerAlignContent();
  if (spacing) s.spacing = spacing;
  return s;
}

function vstack(parent, spacing = 0) {
  const s = parent.addStack();
  s.layoutVertically();
  if (spacing) s.spacing = spacing;
  return s;
}

function addBadge(stack, text, fg, bg) {
  const b = stack.addStack();
  b.setPadding(1.5, 5, 1.5, 5);
  b.cornerRadius = 5;
  b.backgroundColor = col(bg, 0.22);
  addText(b, text, 8.5, "heavy", fg);
  return b;
}

function addHeader(parent, data, { size = 12, title = T.title, showPlan = true } = {}) {
  const row = hstack(parent);
  addText(row, "✻", size + 2, "heavy", THEME.accent);
  row.addSpacer(4);
  addText(row, title, size, "bold", THEME.text);
  const plan = data.subscription && data.subscription.plan;
  if (showPlan && plan) {
    row.addSpacer(5);
    addBadge(row, plan.toUpperCase(), THEME.accent, THEME.accent);
  }
  row.addSpacer();
  if (data.demo) {
    addBadge(row, T.demo, THEME.week[1], THEME.week[0]);
  } else if (data.stale) {
    addText(row, `⚠︎ ${T.offline}`, size - 3, "bold", THEME.warn[1]);
  } else {
    const at = (data.subscription && data.subscription.fetchedAt) || (data.api && data.api.fetchedAt);
    if (at) addText(row, fmtClock(new Date(at)), size - 2, "semibold", THEME.textFaint);
  }
  return row;
}

function sessionColors(sub) {
  return levelColors(THEME.session, sub && sub.session && sub.session.pct);
}
function weekColors(sub) {
  return levelColors(THEME.week, sub && sub.week && sub.week.pct);
}

function addMetric(parent, label, win, colors, { big = 17, small = 9.5 } = {}) {
  const box = vstack(parent, 1);
  const row = hstack(box);
  addText(row, "●", small, "heavy", colors[1]);
  row.addSpacer(4);
  addText(row, label, small + 2, "semibold", THEME.textDim);
  row.addSpacer();
  addText(row, fmtPct(win && win.pct), big, "heavy", THEME.text);
  const sub = hstack(box);
  sub.addSpacer(small + 4);
  addText(sub, win ? fmtReset(win.resetsAt) : T.noData, small, "medium", THEME.textFaint, { scale: 0.7 });
  sub.addSpacer();
  return box;
}

function addSectionTitle(parent, text, right) {
  const row = hstack(parent);
  addText(row, text.toUpperCase(), 9, "bold", THEME.textFaint);
  row.addSpacer();
  if (right) addText(row, right, 9, "semibold", THEME.textFaint);
  return row;
}

// ─── Layouts: Home Screen ───────────────────────────────────────────────────
function mainRings(sub, primary) {
  const s = { pct: sub.session && sub.session.pct, colors: sessionColors(sub) };
  const w = { pct: sub.week && sub.week.pct, colors: weekColors(sub) };
  return primary === "week" ? [w, s] : [s, w];
}

function buildSmallSubscription(w, data, primary) {
  const sub = data.subscription;
  const isWeek = primary === "week";
  const main = isWeek ? sub.week : sub.session;
  const other = isWeek ? sub.session : sub.week;
  addHeader(w, data, { size: 12, showPlan: false });
  w.addSpacer();
  const ringRow = hstack(w);
  ringRow.addSpacer();
  const center = { big: fmtPct(main && main.pct), small: (isWeek ? T.week : T.session).toUpperCase() };
  addImage(ringRow, ringsImage(92, mainRings(sub, primary), center), 92, 92);
  ringRow.addSpacer();
  w.addSpacer();
  const foot = hstack(w);
  const otherColors = isWeek ? sessionColors(sub) : weekColors(sub);
  addText(foot, "●", 8, "heavy", otherColors[1]);
  foot.addSpacer(3);
  addText(foot, `${isWeek ? T.session : T.week} ${fmtPct(other && other.pct)}`, 10.5, "semibold", THEME.textDim);
  foot.addSpacer();
  addText(foot, `↻ ${main ? fmtReset(main.resetsAt, { prefix: false }) : "–"}`, 10.5, "semibold", THEME.textFaint, { scale: 0.7 });
}

function addBudget(parent, api, width) {
  if (!api.budget) return;
  const pct = (api.mtd / api.budget) * 100;
  addImage(parent, barImage(width, 5, pct, levelColors(THEME.api, pct)), width, 5);
  parent.addSpacer(3);
  const row = hstack(parent);
  addText(row, `${fmtPct(pct)} ${T.budgetOf} ${fmtUSD(api.budget)}`, 9.5, "semibold", THEME.textFaint);
  row.addSpacer();
}

function buildSmallApi(w, data) {
  const api = data.api;
  addHeader(w, data, { size: 12, title: T.api, showPlan: false });
  w.addSpacer();
  const big = hstack(w);
  addText(big, fmtUSD(api.mtd), 28, "heavy", THEME.text, { scale: 0.6 });
  big.addSpacer();
  const lbl = hstack(w);
  addText(lbl, `${T.thisMonth} · ${T.yesterday.toLowerCase()} ${fmtUSD(api.yesterday)}`, 9.5, "medium", THEME.textDim, { scale: 0.7 });
  lbl.addSpacer();
  w.addSpacer(6);
  addImage(w, costBarsImage(130, api.budget ? 26 : 38, api.days, THEME.api), 130, api.budget ? 26 : 38);
  w.addSpacer();
  addBudget(w, api, 130);
}

function buildMediumSubscription(w, data) {
  const sub = data.subscription;
  const row = hstack(w);
  const center = { big: fmtPct(sub.session && sub.session.pct), small: T.session.toUpperCase() };
  addImage(row, ringsImage(126, mainRings(sub), center), 126, 126);
  row.addSpacer(12);
  const right = vstack(row);
  addHeader(right, data, { size: 12 });
  right.addSpacer();
  addMetric(right, T.sessionLong, sub.session, sessionColors(sub));
  right.addSpacer(6);
  addMetric(right, T.weekLong, sub.week, weekColors(sub));
  right.addSpacer();
  if (data.api) {
    const api = hstack(right);
    addText(api, `${T.api} ${fmtUSD(data.api.mtd)}`, 10, "bold", THEME.api[1]);
    api.addSpacer(4);
    addText(api, T.thisMonth, 10, "medium", THEME.textFaint);
    api.addSpacer();
  } else {
    addImage(right, sparklineImage(166, 22, data.history, sessionColors(sub)), 166, 22);
  }
}

function buildMediumApi(w, data) {
  const api = data.api;
  addHeader(w, data, { size: 12, title: T.apiSpend, showPlan: false });
  w.addSpacer();
  const row = hstack(w);
  const left = vstack(row);
  left.size = new Size(118, 0);
  addText(left, fmtUSD(api.mtd), 30, "heavy", THEME.text, { scale: 0.6 });
  addText(left, `${T.thisMonth} · ${T.yesterday.toLowerCase()} ${fmtUSD(api.yesterday)}`, 9.5, "medium", THEME.textDim, { scale: 0.7 });
  if (api.tokens7d != null) {
    left.addSpacer(6);
    const tk = hstack(left);
    addText(tk, fmtTokens(api.tokens7d), 10, "bold", THEME.api[1]);
    tk.addSpacer(4);
    addText(tk, T.tokens7d, 10, "medium", THEME.textFaint);
    tk.addSpacer();
  }
  if (api.budget) {
    left.addSpacer(8);
    addBudget(left, api, 118);
  }
  row.addSpacer(12);
  addImage(row, costBarsImage(178, 92, api.days, THEME.api, { labels: true }), 178, 92);
}

function addStat(parent, label, value) {
  const r = hstack(parent);
  r.addSpacer();
  addText(r, label, 10, "medium", THEME.textFaint);
  r.addSpacer(6);
  addText(r, value, 13, "bold", THEME.text);
}

function buildLargeApi(w, data) {
  const api = data.api;
  addHeader(w, data, { size: 14, title: T.apiSpend, showPlan: false });
  w.addSpacer();
  const top = hstack(w);
  const left = vstack(top);
  addText(left, fmtUSD(api.mtd), 40, "heavy", THEME.text, { scale: 0.6 });
  addText(left, T.thisMonth, 11, "medium", THEME.textDim);
  top.addSpacer();
  const right = vstack(top, 4);
  right.size = new Size(150, 0);
  addStat(right, T.yesterday, fmtUSD(api.yesterday));
  if (api.tokens7d != null) addStat(right, T.tokens7d, fmtTokens(api.tokens7d));
  if (api.refreshedAt) addStat(right, T.dataAt, fmtClock(new Date(api.refreshedAt)));
  w.addSpacer();
  if (api.budget) {
    const pct = (api.mtd / api.budget) * 100;
    addSectionTitle(w, T.budget, `${fmtPct(pct)} ${T.budgetOf} ${fmtUSD(api.budget)}`);
    w.addSpacer(5);
    addImage(w, barImage(310, 8, pct, levelColors(THEME.api, pct)), 310, 8);
    w.addSpacer();
  }
  addSectionTitle(w, T.lastDays.replace("{n}", String(SETTINGS.apiChartDays)));
  w.addSpacer(5);
  const h = api.budget ? 128 : 160;
  addImage(w, costBarsImage(310, h, api.days, THEME.api, { labels: true }), 310, h);
}

function buildLarge(w, data) {
  const sub = data.subscription;
  if (!sub) return buildLargeApi(w, data);
  addHeader(w, data, { size: 14, title: T.usage });
  w.addSpacer();

  if (sub) {
    const top = hstack(w);
    const center = { big: fmtPct(sub.session && sub.session.pct), small: T.session.toUpperCase() };
    addImage(top, ringsImage(112, mainRings(sub), center), 112, 112);
    top.addSpacer(14);
    const col1 = vstack(top);
    addMetric(col1, T.sessionLong, sub.session, sessionColors(sub), { big: 20, small: 10 });
    col1.addSpacer(10);
    addMetric(col1, T.weekLong, sub.week, weekColors(sub), { big: 20, small: 10 });
    w.addSpacer();

    const models = (sub.models || []).slice(0, data.api ? 2 : 3);
    if (models.length) {
      addSectionTitle(w, T.models);
      w.addSpacer(5);
      models.forEach((m, i) => {
        const r = hstack(w);
        const name = addText(r, m.name, 11, "semibold", THEME.textDim);
        name.minimumScaleFactor = 0.7;
        r.addSpacer();
        addImage(r, barImage(180, 7, m.pct, levelColors(THEME.model, m.pct)), 180, 7);
        r.addSpacer(8);
        const p = r.addStack();
        p.size = new Size(34, 14);
        p.addSpacer();
        addText(p, fmtPct(m.pct), 11, "bold", THEME.text);
        if (i < models.length - 1) w.addSpacer(5);
      });
      w.addSpacer();
    }

    addSectionTitle(w, T.history, sub.session ? fmtReset(sub.session.resetsAt) : null);
    w.addSpacer(4);
    const sparkH = data.api ? 34 : models.length ? 52 : 70;
    addImage(w, sparklineImage(310, sparkH, data.history, sessionColors(sub)), 310, sparkH);
  }

  if (data.api) {
    const api = data.api;
    w.addSpacer();
    const refreshed = api.refreshedAt ? `${T.dataAt} ${fmtClock(new Date(api.refreshedAt))}` : null;
    addSectionTitle(w, T.apiSpend, refreshed);
    w.addSpacer(4);
    const r = hstack(w);
    const left = vstack(r);
    left.size = new Size(92, 0);
    addText(left, fmtUSD(api.mtd), 22, "heavy", THEME.text, { scale: 0.6 });
    addText(left, T.thisMonth, 9.5, "medium", THEME.textDim);
    if (api.budget) {
      left.addSpacer(4);
      const pct = (api.mtd / api.budget) * 100;
      addImage(left, barImage(84, 4, pct, levelColors(THEME.api, pct)), 84, 4);
    } else if (api.tokens7d != null) {
      addText(left, `${fmtTokens(api.tokens7d)} ${T.tokens7d}`, 9, "medium", THEME.textFaint, { scale: 0.7 });
    }
    r.addSpacer(10);
    addImage(r, costBarsImage(208, 40, api.days, THEME.api), 208, 40);
  }
}

// ─── Layouts: Lock Screen (rendered monochrome by iOS) ──────────────────────
const MONO = ["#FFFFFF", "#FFFFFF"];
const MONO_TRACK = () => col("#FFFFFF", 0.22);

function buildCircular(w, data, primary) {
  w.addAccessoryWidgetBackground = true;
  const sub = data.subscription;
  let rings;
  let big;
  let small;
  if (primary === "api" || !sub) {
    const api = data.api;
    const pct = api && api.budget ? (api.mtd / api.budget) * 100 : null;
    rings = [{ pct: pct == null ? 0 : pct, colors: MONO, track: MONO_TRACK() }];
    big = api ? fmtUSD(api.mtd).replace(/\.\d+$/, "") : "–";
    small = T.api;
  } else {
    const main = primary === "week" ? sub.week : sub.session;
    const other = primary === "week" ? sub.session : sub.week;
    rings = [
      { pct: main && main.pct, colors: MONO, track: MONO_TRACK() },
      { pct: other && other.pct, colors: ["#FFFFFF", "#FFFFFF"], track: col("#FFFFFF", 0.15) },
    ];
    big = main ? String(Math.round(main.pct)) : "–";
    small = (primary === "week" ? T.week : T.session).toUpperCase();
  }
  const row = hstack(w);
  row.addSpacer();
  const img = ringsImage(64, rings, { big, small, bigColor: col("#FFFFFF"), smallColor: col("#FFFFFF", 0.75) }, {
    glow: false,
    capShadow: false,
    width: rings.length > 1 ? 5.5 : 6.5,
    bigSize: 17,
    smallSize: 7,
  });
  addImage(row, img, 64, 64);
  row.addSpacer();
}

function addMonoBar(parent, label, pct, right) {
  const r = hstack(parent);
  const l = r.addStack();
  l.size = new Size(34, 13);
  addText(l, label, 11, "semibold", "#FFFFFF");
  l.addSpacer();
  addImage(r, barImage(70, 6, pct, MONO, { track: MONO_TRACK() }), 70, 6);
  r.addSpacer(5);
  addText(r, right, 11, "bold", "#FFFFFF", { scale: 0.7 });
  r.addSpacer();
}

function buildRectangular(w, data, primary) {
  const sub = data.subscription;
  const head = hstack(w);
  addText(head, "✻", 11, "heavy", "#FFFFFF");
  head.addSpacer(3);
  addText(head, primary === "api" || !sub ? T.apiSpend : T.title, 11, "bold", "#FFFFFF");
  head.addSpacer();
  if (sub && sub.session && primary !== "api") {
    addText(head, `↻ ${fmtReset(sub.session.resetsAt, { prefix: false })}`, 10, "medium", col("#FFFFFF", 0.7), { scale: 0.7 });
  }
  w.addSpacer(3);
  if (primary === "api" || !sub) {
    const api = data.api;
    if (!api) return addText(w, T.noData, 11, "medium", "#FFFFFF");
    const pct = api.budget ? (api.mtd / api.budget) * 100 : 0;
    addMonoBar(w, T.api, pct, fmtUSD(api.mtd));
    w.addSpacer(2);
    addText(w, `${T.yesterday} ${fmtUSD(api.yesterday)}${api.tokens7d != null ? ` · ${fmtTokens(api.tokens7d)} tok` : ""}`, 10, "medium", col("#FFFFFF", 0.7));
    return;
  }
  addMonoBar(w, T.session, sub.session && sub.session.pct, fmtPct(sub.session && sub.session.pct));
  w.addSpacer(2);
  addMonoBar(w, T.week, sub.week && sub.week.pct, fmtPct(sub.week && sub.week.pct));
}

function buildInline(w, data, primary) {
  const sub = data.subscription;
  let text;
  if ((primary === "api" || !sub) && data.api) text = `✻ ${T.api} ${fmtUSD(data.api.mtd)} ${T.thisMonth}`;
  else if (sub) text = `✻ ${T.session} ${fmtPct(sub.session && sub.session.pct)} · ${T.week} ${fmtPct(sub.week && sub.week.pct)}`;
  else text = `✻ ${T.noData}`;
  addText(w, text, 12, "semibold", "#FFFFFF");
}

// ─── Error / setup widget ───────────────────────────────────────────────────
function buildMessage(w, family, lines) {
  if (family.startsWith("accessory")) {
    addText(w, `✻ ${lines[0]}`, 11, "semibold", "#FFFFFF", { lines: 3 });
    return;
  }
  addHeader(w, { demo: false, stale: false }, { size: 12, showPlan: false });
  w.addSpacer();
  const line = (text, size, weight, color, n) => {
    const r = hstack(w);
    addText(r, text, size, weight, color, { lines: n, scale: 0.8 });
    r.addSpacer();
  };
  line(lines[0], 13, "bold", THEME.text, 2);
  w.addSpacer(4);
  lines.slice(1).forEach((l) => line(l, 10, "medium", THEME.textDim, 4));
  w.addSpacer();
}

// ─── Assemble ───────────────────────────────────────────────────────────────
const BG_SIZES = { small: [170, 170], medium: [364, 170], large: [364, 382], extraLarge: [715, 382] };

function normalizeParam(p) {
  const v = (p || "").trim().toLowerCase();
  if (["api", "cost", "kost", "kostnad"].includes(v)) return "api";
  if (["week", "weekly", "uke", "ukentlig"].includes(v)) return "week";
  return "session";
}

async function buildWidget(family, data, param) {
  const w = new ListWidget();
  const primary = normalizeParam(param);
  const isAccessory = family.startsWith("accessory");
  w.refreshAfterDate = new Date(Date.now() + SETTINGS.refreshMinutes * 60000);
  w.url = data.unconfigured ? URLScheme.forRunningScript() : SETTINGS.tapUrl;

  if (!isAccessory) {
    const [bw, bh] = BG_SIZES[family] || BG_SIZES.medium;
    w.backgroundImage = backgroundImage(bw, bh);
    w.setPadding(14, 15, 14, 15);
  }

  const sub = data.subscription;
  const api = data.api;
  if (!sub && !api) {
    buildMessage(w, family, [T.noData, ...(data.errors.length ? data.errors : [T.setupHint])]);
    w.url = URLScheme.forRunningScript();
    return w;
  }

  const wantApi = (primary === "api" && api) || !sub;
  switch (family) {
    case "small":
      if (wantApi) buildSmallApi(w, data);
      else buildSmallSubscription(w, data, primary);
      break;
    case "large":
    case "extraLarge":
      buildLarge(w, data);
      break;
    case "accessoryCircular":
      buildCircular(w, data, wantApi ? "api" : primary);
      break;
    case "accessoryRectangular":
      buildRectangular(w, data, wantApi ? "api" : primary);
      break;
    case "accessoryInline":
      buildInline(w, data, wantApi ? "api" : primary);
      break;
    default:
      if (wantApi) buildMediumApi(w, data);
      else buildMediumSubscription(w, data);
  }
  return w;
}

// ─── In-app setup menu ──────────────────────────────────────────────────────
async function showMessage(title, message) {
  const a = new Alert();
  a.title = title;
  a.message = message;
  a.addAction(T.ok);
  await a.presentAlert();
}

async function promptSecret(title, message, current) {
  const a = new Alert();
  a.title = title;
  a.message = message;
  a.addSecureTextField("", "");
  a.addAction(T.save);
  if (current) a.addDestructiveAction(T.remove);
  a.addCancelAction(T.cancel);
  const i = await a.presentAlert();
  if (i === -1) return undefined; // cancelled
  if (i === 1) return null; // remove
  return a.textFieldValue(0).trim();
}

async function setSessionKey() {
  const current = Store.get(KEYS.sessionKey);
  const v = await promptSecret(T.setSession, T.sessionHelp, current);
  if (v === undefined) return;
  Store.set(KEYS.orgId, null);
  Store.set(KEYS.orgId + ".plan", null);
  Store.set(KEYS.sessionKey, v);
  if (!v) return;
  try {
    const s = await fetchSubscription(v);
    await showMessage(
      `${T.connected}${s.plan ? ` · ${s.plan}` : ""}`,
      `${T.sessionLong}: ${fmtPct(s.session && s.session.pct)}\n${T.weekLong}: ${fmtPct(s.week && s.week.pct)}`
    );
  } catch (e) {
    await showMessage(T.failed, errMsg(e));
  }
}

async function setAdminKey() {
  const current = Store.get(KEYS.adminKey);
  const v = await promptSecret(T.setAdmin, T.adminHelp, current);
  if (v === undefined) return;
  Store.set(KEYS.adminKey, v);
  if (!v) return;
  try {
    const a = await fetchApi(v, getCredentials().budget);
    await showMessage(T.connected, `${fmtUSD(a.mtd)} ${T.thisMonth}`);
  } catch (e) {
    await showMessage(T.failed, errMsg(e));
  }
}

async function setBudget() {
  const a = new Alert();
  a.title = T.setBudget;
  a.message = T.budgetHelp;
  const field = a.addTextField("100", Store.get(KEYS.budget) || "");
  field.setDecimalPadKeyboard();
  a.addAction(T.save);
  a.addCancelAction(T.cancel);
  if ((await a.presentAlert()) === -1) return;
  const v = parseFloat(a.textFieldValue(0).replace(",", "."));
  Store.set(KEYS.budget, isFinite(v) && v > 0 ? String(v) : null);
}

async function resetAll() {
  Object.values(KEYS).forEach((k) => Store.set(k, null));
  Store.set(KEYS.orgId + ".plan", null);
  Files.remove("cache.json");
  Files.remove("history.json");
  await showMessage(T.menuTitle, T.resetDone);
}

async function preview(family) {
  const data = await loadData();
  const w = await buildWidget(family, data, "");
  const fn = {
    small: "presentSmall",
    medium: "presentMedium",
    large: "presentLarge",
    accessoryCircular: "presentAccessoryCircular",
    accessoryRectangular: "presentAccessoryRectangular",
    accessoryInline: "presentAccessoryInline",
  }[family];
  if (typeof w[fn] === "function") await w[fn]();
  else await w.presentMedium();
}

async function runInApp() {
  for (;;) {
    const c = getCredentials();
    const mark = (v) => (v ? T.set : T.unset);
    const items = [
      [T.previewSmall, () => preview("small")],
      [T.previewMedium, () => preview("medium")],
      [T.previewLarge, () => preview("large")],
      [T.previewCircular, () => preview("accessoryCircular")],
      [T.previewRect, () => preview("accessoryRectangular")],
      [T.previewInline, () => preview("accessoryInline")],
      [`${T.setSession}  ${mark(c.sessionKey)}`, setSessionKey],
      [`${T.setAdmin}  ${mark(c.adminKey)}`, setAdminKey],
      [`${T.setBudget}  ${c.budget ? fmtUSD(c.budget) : T.unset}`, setBudget],
      [`${T.toggleDemo}: ${c.demo ? T.on : T.off}`, async () => Store.set(KEYS.demo, c.demo ? null : "1")],
      [T.reset, resetAll],
    ];
    const a = new Alert();
    a.title = T.menuTitle;
    a.message = `${T.menuMsg}\nv${VERSION}`;
    items.forEach(([label]) => a.addAction(label));
    a.addCancelAction(T.cancel);
    const i = await a.presentSheet();
    if (i === -1) return;
    await items[i][1]();
  }
}

// ─── Entry point ────────────────────────────────────────────────────────────
async function main() {
  const inWidget = config.runsInWidget || config.runsInAccessoryWidget;
  if (inWidget) {
    const family = config.widgetFamily || "medium";
    let widget;
    try {
      widget = await buildWidget(family, await loadData(), args.widgetParameter);
    } catch (e) {
      widget = new ListWidget();
      buildMessage(widget, family, [T.failed, errMsg(e)]);
    }
    Script.setWidget(widget);
  } else {
    await runInApp();
  }
  Script.complete();
}

await main();
