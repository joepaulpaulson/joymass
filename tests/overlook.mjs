import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const base = process.env.URL_BASE || "http://localhost:3000";
try {
  const page = await b.newPage({ viewport: { width: 960, height: 540 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base + "/overlook/");
  await page.waitForFunction(() => ready && roadReady);
  const waitForProgress = async (v) =>
    page.waitForFunction((n) => Math.abs(t - n) < 0.01, v, { timeout: 12000 });
  const scroll = async (n) => {
    await page.evaluate(
      (n) =>
        scrollTo(0, n * (document.documentElement.scrollHeight - innerHeight)),
      n,
    );
    await waitForProgress(n);
  };
  await page.locator("#play").click({ timeout: 4000 });
  await page.waitForFunction(() => auto && t > 0.005);
  await page.evaluate(() => document.getElementById("play").click());
  assert(!(await page.evaluate(() => auto)));
  await page.locator("#road").click();
  assert(await page.evaluate(() => auto && t >= 19 / 35));
  await page.evaluate(() => setPlay(false));
  await scroll(0.7);
  assert.equal(await page.evaluate(() => gl.getError()), 0);
  await scroll(0.48);
  assert.equal(await page.evaluate(() => gl.getError()), 0);
  await scroll(1);
  await page.waitForFunction(() => t > 0.998);
  assert.equal(
    await page
      .locator("p span")
      .last()
      .evaluate((e) => e.style.opacity),
    "1",
  );
  await page.evaluate(() => document.getElementById("play").click());
  assert(await page.evaluate(() => auto && t < 0.05));
  await page.evaluate(() => document.getElementById("again").click());
  await page.setViewportSize({ width: 1280, height: 800 });
  await scroll(1);
  await page.waitForFunction(() => t > 0.998);
  assert.equal(await page.evaluate(() => gl.getError()), 0);
  if (process.env.JOYMASS_FRAME)
    await page.screenshot({ path: process.env.JOYMASS_FRAME });
  await scroll(0.68);
  await scroll(0);
  await page.waitForFunction(() => t < 0.003);
  await page.setInputFiles("#choose", "public/art/sky.webp");
  await page.waitForFunction(() => photoAspect > 0);
  const pending = page.waitForEvent("download");
  await page.evaluate(() => document.getElementById("save").click());
  const saved = readFileSync(await (await pending).path(), "utf8");
  assert(
    saved.includes(
      "data:image/webp;base64," + readFileSync("public/art/sky.webp", "base64"),
    ),
  );
  await page.route("**/local-copy", (r) =>
    r.fulfill({ contentType: "text/html", body: saved }),
  );
  await page.goto(base + "/local-copy");
  await page.waitForFunction(() => photoAspect > 0 && ready && roadReady);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await scroll(1);
  assert.equal(await page.evaluate(() => gl.getError()), 0);
  assert.deepEqual(errors, []);
  console.log("Descent checks passed");
} finally {
  await b.close();
}
