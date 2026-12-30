// Renders film.html to video.
//   node render.mjs site            → out/copy-anywhere-site.mp4
//   node render.mjs ext             → out/copy-anywhere-ext.mp4
//   node render.mjs pdf             → out/copy-anywhere-pdf.mp4
//   node render.mjs split | switch | pdf-split | snip   → the labelled comparisons in compare.html
//   node render.mjs site 3,7.5,12   → stills only, one contact sheet in $TMPDIR
// Needs ffmpeg and a Playwright Chromium. Set PLAYWRIGHT_FROM to a package.json that has playwright-core.
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { createRequire } from "node:module"; import { pathToFileURL } from "node:url"; import { spawnSync } from "node:child_process";
const here = import.meta.dirname, [cut = "site", stills] = process.argv.slice(2), FPS = 60, WORKERS = 4;
const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || path.join(here, "../../Chrome Extensions/copy-anywhere-copy/tests/parser/package.json"))("playwright-core");
const cache = path.join(os.homedir(), "Library/Caches/ms-playwright");
const shell = fs.readdirSync(cache).filter((n) => /^chromium_headless_shell-\d+$/.test(n)).sort((a, b) => a.split("-").at(-1) - b.split("-").at(-1)).at(-1);
const find = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { const r = find(f); if (r) return r; } else if (/^(chrome-headless-shell|headless_shell)$/.test(e.name)) return f; } };
const ff = (...a) => { const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" }); if (r.status) process.exit(1); };
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "film-"));
const open = async () => {
  const browser = await chromium.launch({ executablePath: find(path.join(cache, shell)) });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.goto(pathToFileURL(path.join(here, /^(split|switch|pdf-split|snip)$/.test(cut) ? "compare.html" : "film.html")).href + "?v=" + cut);
  return { browser, page, length: await page.evaluate(() => window.ready) };
};
const shoot = async (page, t, file) => { await page.evaluate((t) => window.seek(t), t); await page.screenshot({ path: file, type: "jpeg", quality: 97 }); };

if (stills) {
  const { browser, page } = await open(); const times = stills.split(",").map(Number);
  for (const [i, t] of times.entries()) await shoot(page, t, path.join(dir, `${String(i).padStart(5, "0")}.jpg`));
  await browser.close();
  const sheet = path.join(os.tmpdir(), `sheet-${cut}.jpg`), cols = Math.min(3, times.length);
  ff("-i", path.join(dir, "%05d.jpg"), "-vf", `scale=800:-1,tile=${cols}x${Math.ceil(times.length / cols)}:padding=8`, "-frames:v", "1", "-update", "1", sheet); console.log(sheet);
} else {
  let total;
  await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
    const { browser, page, length } = await open(); total = length * FPS;
    // Each worker takes one continuous stretch.
    for (let f = Math.floor(total * w / WORKERS); f < Math.floor(total * (w + 1) / WORKERS); f++) await shoot(page, f / FPS, path.join(dir, `${String(f).padStart(5, "0")}.jpg`));
    await browser.close();
  }));
  const made = fs.readdirSync(dir).length; if (made !== total) throw new Error(`${made} of ${total} frames`);
  const input = ["-framerate", String(FPS), "-i", path.join(dir, "%05d.jpg")], name = path.join(here, "out", "copy-anywhere-" + cut), color = ["-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
  ff(...input, ...color, "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-movflags", "+faststart", name + ".mp4");
  console.log(name + ".mp4", (fs.statSync(name + ".mp4").size / 1e6).toFixed(1) + " MB", total, "frames");
}
fs.rmSync(dir, { recursive: true });
