// Render the Scriptable widget in Chromium with mocked APIs.
// usage: node render.mjs ../claude-usage-widget.js [outdir]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [, , scriptPath, outDir = path.join(here, "out")] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const code = fs.readFileSync(scriptPath, "utf8");
const font = (w) =>
  `@font-face{font-family:Nunito;font-weight:${w};src:url(data:font/woff2;base64,${fs
    .readFileSync(path.join(here, `node_modules/@fontsource/nunito/files/nunito-latin-${w}-normal.woff2`))
    .toString("base64")}) format('woff2');}`;
const css = [500, 600, 700, 800, 900].map(font).join("\n");

const now = Date.now();
const iso = (ms) => new Date(now + ms).toISOString();
const DAY = 86400000;
function costRows() {
  const rows = [];
  const today = new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate()));
  const vals = [180, 420, 95, 0, 610, 1220, 870, 333, 1540, 2210, 760, 120, 980, 1430, 520, 0, 300, 1880, 2440, 1010, 640, 90, 1300, 1720, 860, 410, 1900, 2300, 700, 150, 60];
  for (let i = 30; i >= 0; i--) {
    const s = new Date(today.getTime() - i * DAY);
    if (vals[i] === 0) continue;
    rows.push({ starting_at: s.toISOString().replace(".000", ""), ending_at: new Date(s.getTime() + DAY).toISOString(), group: {}, cost: { currency: "USD", amount: (vals[i] * 1).toFixed(6), list_amount: "0", requests: 10 } });
  }
  return rows;
}
const fixtures = {
  "claude.ai/api/organizations/org-1/usage": {
    body: {
      five_hour: { utilization: 87, resets_at: iso(47 * 60000) },
      seven_day: { utilization: 63, resets_at: iso(2 * DAY + 4 * 3600000) },
      seven_day_oauth_apps: null,
      seven_day_opus: { utilization: 94, resets_at: iso(2 * DAY) },
      seven_day_sonnet: { utilization: 31, resets_at: iso(2 * DAY) },
    },
  },
  "claude.ai/api/organizations": { body: [{ uuid: "org-1", name: "Personal", capabilities: ["chat", "claude_max"] }] },
  "analytics/cost": { body: { data: costRows(), has_more: false, next_page: null, data_refreshed_at: iso(-2 * 3600000) } },
  "analytics/usage": { body: { data: [{ usage: { total_tokens: 128400000 } }], has_more: false, data_refreshed_at: iso(-2 * 3600000) } },
};

const scenarios = [
  { name: "demo-no", lang: "nb-NO", keychain: {}, fetchMap: {} },
  { name: "demo-en", lang: "en-US", keychain: {}, fetchMap: {} },
  { name: "live-both", lang: "nb-NO", keychain: { "claude-usage-widget.sessionKey": "sk-ant-sid01-x", "claude-usage-widget.adminKey": "sk-ant-admin01-x", "claude-usage-widget.monthlyBudgetUSD": "150" }, fetchMap: fixtures },
  { name: "live-sub", lang: "nb-NO", keychain: { "claude-usage-widget.sessionKey": "sk-ant-sid01-x" }, fetchMap: fixtures },
  { name: "live-api", lang: "en-US", keychain: { "claude-usage-widget.adminKey": "sk-ant-admin01-x", "claude-usage-widget.monthlyBudgetUSD": "300" }, fetchMap: fixtures },
  { name: "stale", lang: "nb-NO", keychain: { "claude-usage-widget.sessionKey": "sk", "claude-usage-widget.orgId": "org-1" }, files: { "/docs/claude-usage-widget/cache.json": JSON.stringify({ subscription: { plan: "Pro", session: { pct: 12, resetsAt: iso(3 * 3600000) }, week: { pct: 44, resetsAt: iso(5 * DAY) }, models: [{ name: "Opus", pct: 50 }, { name: "Sonnet", pct: 20 }, { name: "Haiku", pct: 2 }], fetchedAt: iso(-3600000) }, api: null }) }, fetchMap: { "claude.ai/api/organizations": { status: 503, body: "<html>cloudflare</html>" } } },
  { name: "error", lang: "nb-NO", keychain: { "claude-usage-widget.sessionKey": "bad" }, fetchMap: { "claude.ai/api/organizations": { status: 401, body: { error: { type: "permission_error", message: "Invalid authorization" } } } } },
];
const families = [
  ["small", ""], ["small", "week"], ["small", "api"], ["medium", ""], ["medium", "api"], ["large", ""],
  ["accessoryCircular", ""], ["accessoryRectangular", ""], ["accessoryInline", ""],
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1200, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.setContent(`<html><head><style>${css}
body{margin:0;background:#d9d4cf;font-family:Nunito}
.grid{display:flex;flex-wrap:wrap;gap:26px;padding:26px;align-items:flex-start;width:1100px}
.lock{display:flex;gap:18px;align-items:center;padding:18px 22px;border-radius:24px;background:linear-gradient(135deg,#3a4a6b,#1c2236 60%,#4b2e3a)}
.cap{font:700 11px Nunito;color:#555;margin-top:6px}
</style></head><body><div id=root class=grid></div></body></html>`);
await page.addScriptTag({ path: path.join(here, "mock.js") });
await page.evaluate(() => document.fonts.ready);

for (const sc of scenarios) {
  const result = await page.evaluate(
    async ({ code, sc, families }) => {
      const root = document.getElementById("root");
      root.innerHTML = "";
      const files = { ...(sc.files || {}) };
      const out = [];
      const lock = document.createElement("div");
      lock.className = "lock";
      for (const [family, param] of families) {
        SCR.requests = [];
        let w;
        try {
          w = await SCR.run(code, { family, param, keychain: { ...sc.keychain }, files, lang: sc.lang, fetchMap: sc.fetchMap });
        } catch (e) {
          out.push(`${family}/${param}: THROW ${e.message}\n${e.stack}`);
          continue;
        }
        const box = document.createElement("div");
        if (family.startsWith("accessory")) {
          SCR.mount(w, family, lock);
        } else {
          SCR.mount(w, family, box);
          const cap = document.createElement("div");
          cap.className = "cap";
          cap.textContent = `${family}${param ? ` · ${param}` : ""}`;
          box.appendChild(cap);
          root.appendChild(box);
        }
        out.push(`${family}/${param}: ok, requests=${SCR.requests.map((r) => r.url.split("?")[0]).join(",")}`);
      }
      root.appendChild(lock);
      return out;
    },
    { code, sc, families }
  );
  await page.waitForTimeout(100);
  await page.locator("#root").screenshot({ path: path.join(outDir, `${sc.name}.png`) });
  console.log(`== ${sc.name}\n` + result.join("\n"));
}
if (errors.length) console.log("PAGE ERRORS:\n" + errors.join("\n"));
await browser.close();
