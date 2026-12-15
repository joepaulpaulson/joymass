import { chromium } from "playwright";
import assert from "node:assert/strict";
const base = process.env.URL_BASE || "http://localhost:3000";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(base + "/create/");
  await p.locator("input").first().fill("José & Family");
  await p.locator("input").last().fill("Jo");
  await p.locator("textarea").fill("<b>Peace</b>");
  await p.locator(".gold").click();
  const url = await p.locator("#link").inputValue();
  await p.getByText("Copy link").click();
  await p.getByText("Link copied.").waitFor({ timeout: 3000 });
  assert.equal(await p.evaluate(() => navigator.clipboard.readText()), url);
  assert(
    new URL(await p.locator("a").last().getAttribute("href")).searchParams
      .get("text")
      .endsWith(url),
  );
  await p.goto(url);
  await p.locator(".sound").click();
  assert.equal(await p.locator(".sound").getAttribute("aria-pressed"), "true");
  await p.locator(".sound").click();
  assert.equal(await p.locator(".sound").getAttribute("aria-pressed"), "false");
  assert.equal(await p.locator("h2").innerText(), "Dear José & Family,");
  assert.equal(await p.locator(".personal").innerText(), "<b>Peace</b>");
  const scroll = async (percent) => {
    await p.evaluate((n) => scrollTo(0, n * 0.06 * innerHeight), percent);
    await p.waitForTimeout(160);
  };
  for (const [width, height] of [
    [1366, 768],
    [1280, 800],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForTimeout(300);
    for (const n of [0, 47, 76, 100, 76, 0]) {
      await scroll(n);
      const {
        x,
        y,
        width: w,
        height: h,
      } = await p.locator(".star").boundingBox();
      if (n === 0 || n === 76) {
        console.log(n, x + w / 2, y + h / 2, height);
        assert(Math.abs(x + w / 2 - width / 2) < 2);
        assert(
          Math.abs(
            y +
              h / 2 -
              (n === 0
                ? 0.285 * height
                : Math.min(height, (width * 941) / 1672) * (0.204 - 0.086)),
          ) < 2,
        );
      }
      if (n === 100)
        assert.equal(
          await p.locator(".end").evaluate((e) => getComputedStyle(e).opacity),
          "1",
        );
    }
    console.log(width, height, "passed");
  }
  await scroll(76);
  await p.reload();
  await p.waitForTimeout(600);
  assert(await p.evaluate(() => scrollY > 0));
  await scroll(100);
  await p.locator(".end button").click();
  assert.equal(await p.evaluate(() => scrollY), 0);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.waitForTimeout(250);
  assert.equal(await p.locator(".star").isVisible(), false);
  assert.equal(
    await p.locator(".end").evaluate((e) => getComputedStyle(e).opacity),
    "1",
  );
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
}
