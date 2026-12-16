// Render a marketing-style preview of the demo widgets.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const here = path.dirname(fileURLToPath(import.meta.url));
const [, , scriptPath, outFile, lang = "nb-NO"] = process.argv;
const code = fs.readFileSync(scriptPath, "utf8");
const font = (w) => `@font-face{font-family:Nunito;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(here, `node_modules/@fontsource/nunito/files/nunito-latin-${w}-normal.woff2`)).toString("base64")}) format('woff2');}`;
const css = [500, 600, 700, 800, 900].map(font).join("\n");
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 820, height: 700 } });
await page.setContent(`<html><head><style>${css}
body{margin:0;font-family:Nunito}
#stage{display:inline-flex;gap:22px;padding:34px;background:radial-gradient(120% 90% at 85% 0%,#6b3a26 0%,#2a1a13 40%,#120d14 75%,#0b0a18 100%)}
.col{display:flex;flex-direction:column;gap:22px}
.row{display:flex;gap:22px;align-items:center}
.lock{display:flex;gap:16px;align-items:center;padding:14px 18px;border-radius:26px;background:rgba(255,255,255,.07);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.08)}
</style></head><body><div id=stage>
<div class=col><div id=medium></div><div class=row><div id=small></div><div id=smallapi></div></div><div class=lock id=lock></div></div>
<div class=col><div id=large></div><div id=mediumapi></div></div>
</div></body></html>`);
await page.addScriptTag({ path: path.join(here, "mock.js") });
await page.evaluate(() => document.fonts.ready);
await page.evaluate(async ({ code, lang }) => {
  const put = async (id, family, param) => {
    const w = await SCR.run(code, { family, param, keychain: { "claude-usage-widget.demo": "1" }, files: {}, lang, fetchMap: {} });
    SCR.mount(w, family, document.getElementById(id));
  };
  await put("medium", "medium", "");
  await put("small", "small", "");
  await put("smallapi", "small", "api");
  await put("large", "large", "");
  await put("mediumapi", "medium", "api");
  await put("lock", "accessoryCircular", "");
  await put("lock", "accessoryRectangular", "");
}, { code, lang });
await page.waitForTimeout(100);
await page.locator("#stage").screenshot({ path: outFile });
await browser.close();
