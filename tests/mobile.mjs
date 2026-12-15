import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const base = process.env.URL_BASE || "http://localhost:3000";
const errors = [];
try {
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
    reducedMotion: "reduce",
  });
  phone.setDefaultTimeout(60000);
  phone.on("pageerror", (error) => errors.push(error.message));
  phone.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await phone.goto(base + "/create/");
  await phone.locator("input").first().fill("Anna");
  await phone.locator("input").last().fill("James");
  const note = "A Christmas memory for you. ".repeat(10).trim();
  await phone.locator("textarea").fill(note);
  await phone.locator(".gold").tap();
  const url = await phone.locator("#link").inputValue();
  const fits = () =>
    phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  assert(await fits());
  await phone.goto(url);
  await phone.waitForFunction(
    () =>
      typeof artReady !== "undefined" &&
      ready &&
      roadReady &&
      stableReady &&
      artReady,
  );
  assert(await fits());
  assert.equal(
    await phone.locator("#follow").textContent(),
    "SWIPE UP TO FOLLOW",
  );
  assert(
    await phone.evaluate(
      () => canvas.width * canvas.height <= 850000 && !music,
    ),
  );
  await phone.tap("#sound");
  await phone.waitForFunction(
    () => music?.playing && music.ctx.state === "running",
  );
  await phone.tap("#sound");
  await phone.waitForFunction(() => music.ctx.state === "suspended");
  const session = await phone.context().newCDPSession(phone);
  const finger = (type, y) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 180, y }] : [],
    });
  await finger("touchStart", 560);
  for (const y of [505, 440, 375, 310, 245]) await finger("touchMove", y);
  await phone.waitForTimeout(180);
  await finger("touchEnd");
  console.log("Swipe", await phone.evaluate(() => scrollY));
  await phone.waitForFunction(() => t > 0.01);
  await phone.evaluate(() => scrollTo(0, scrollRange() * 0.45));
  await phone.waitForFunction(() => Math.abs(t - 0.45) < 0.002);
  await phone.setViewportSize({ width: 390, height: 765 });
  await phone.waitForFunction(
    () => innerHeight === 765 && Math.abs(t - 0.45) < 0.002,
  );
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone.waitForFunction(
    () => innerWidth === 844 && Math.abs(t - 0.45) < 0.002,
  );
  for (const [width, height] of [
    [844, 390],
    [320, 568],
    [430, 932],
    [768, 1024],
  ]) {
    console.log(width, height);
    await phone.setViewportSize({ width, height });
    await phone.waitForFunction((w) => viewportWidth === w, width);
    await phone.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await phone.waitForFunction(
      () =>
        t > 0.998 &&
        !letter.inert &&
        $("replay").getBoundingClientRect().bottom <= innerHeight + 1,
    );
    assert(await fits());
    assert.equal(await phone.locator("#note").textContent(), note);
    assert(
      await phone.evaluate(
        () => letter.scrollWidth <= letter.clientWidth + 1 && !gl.getError(),
      ),
    );
  }
  await phone.tap("#replay");
  await phone.waitForFunction(() => t < 0.01);
  await phone.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await phone.reload();
  await phone.waitForSelector(".still #letter");
  assert.equal(await phone.locator("#note").textContent(), note);
  assert.deepEqual(errors, []);
  console.log(
    "Touch scroll, sound, resize, rotation, letter, creator, replay and WebGL fallback passed",
  );
} finally {
  await browser.close();
}
