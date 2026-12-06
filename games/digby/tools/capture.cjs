// Renders the CrazyGames covers and the preview video from the game's deterministic ?capture=1 mode.
// node games/digby/tools/capture.cjs   (build dist/index.html first; needs Playwright + ffmpeg)
// The landscape cover IS frame 0 of the video, and the video holds that frame for its first 2 seconds.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const URL = "file://" + path.join(ROOT, "dist/index.html");
const OUT = path.join(ROOT, "marketing");
const TMP = process.env.FRAMES_DIR || path.join(require("os").tmpdir(), "digby_frames");
const FPS = 30, FRAMES = 600, LOGO = 60, FADE = 15;

async function render(browser, w, h, frames, dir) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.log("PAGEERROR", e.message));
  await page.goto(URL + "?capture=1&seed=7");
  await page.waitForFunction(() => window.__cap);
  await page.evaluate(() => document.fonts.ready);
  fs.mkdirSync(dir, { recursive: true });
  for (let f = 0; f < frames; f++) {
    const a = f < LOGO ? 1 : Math.max(0, 1 - (f - LOGO) / FADE);
    const info = await page.evaluate(([a, f]) => { __cap.logo(a); return __cap.step(f === 0 ? 0 : 1); }, [a, f]);
    await page.screenshot({ path: path.join(dir, `f${String(f).padStart(4, "0")}.png`) });
    if (f % 60 === 0) console.log(`${w}x${h} frame ${f}`, JSON.stringify(info));
  }
  await page.close();
}

(async () => {
  fs.rmSync(TMP, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  await render(browser, 1920, 1080, FRAMES, path.join(TMP, "land"));
  fs.copyFileSync(path.join(TMP, "land", "f0000.png"), path.join(OUT, "cover_landscape_1920x1080.png"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(TMP, "land", "f%04d.png"),
    "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
    path.join(OUT, "preview_landscape_1920x1080.mp4")]);
  for (const [w, h, name] of [[800, 1200, "cover_portrait_800x1200.png"], [800, 800, "cover_square_800x800.png"]]) {
    await render(browser, w, h, 1, path.join(TMP, name));
    fs.copyFileSync(path.join(TMP, name, "f0000.png"), path.join(OUT, name));
  }
  await browser.close();
  console.log("done ->", OUT);
})();
