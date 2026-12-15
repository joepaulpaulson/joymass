import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
const base = process.env.URL_BASE || "http://localhost:3000";
const errors = [];
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  p.setDefaultTimeout(35000);
  await p.goto(base + "/create/");
  const name = "José & 王明",
    from = "മേരി",
    msg = "Thank you for everything. ".repeat(9) + "<b>Peace & love</b>";
  await p.locator("input").first().fill(name);
  await p.locator("input").last().fill(from);
  await p.locator("textarea").fill(msg);
  await p.locator(".gold").click();
  const url = await p.locator("#link").inputValue();
  assert(url.startsWith(base + "/#v=1&"));
  const preview = await p.getByText("Preview letter").getAttribute("href");
  assert.equal(preview, url + "&preview=blessing");
  assert(!url.includes("&preview="));
  console.log("Creator link passed");
  await p.goto(url);
  await p.waitForFunction(() => ready && roadReady && stableReady && artReady);
  assert.equal(await p.locator("#recipient").textContent(), name);
  assert.equal(await p.locator("#sender").textContent(), from);
  assert.equal(await p.locator("#note").textContent(), msg);
  assert.equal(await p.locator("#note *").count(), 0);
  assert.equal(await p.locator("#letter section:not(#note)").count(), 3);
  assert.deepEqual(
    await p.locator("button").evaluateAll((els) => els.map((el) => el.id)),
    ["replay", "sound"],
  );
  assert(await p.evaluate(() => !auto && t === 0 && letter.inert));
  await p.keyboard.press("Space");
  await p.waitForFunction(() => auto);
  await p.keyboard.press("Space");
  await p.waitForFunction(() => !auto);
  await p.evaluate(() => document.getElementById("sound").click());
  await p.waitForFunction(() => music?.playing);
  await p.evaluate(() => document.getElementById("sound").click());
  await p.waitForFunction(() => !music.playing);
  console.log("Shortcut and music passed");
  const seek = async (seconds) => {
    await p.evaluate(
      (s) => scrollTo(0, (s / duration) * scrollRange()),
      seconds,
    );
    await p.waitForFunction((s) => Math.abs(t * duration - s) < 0.06, seconds);
    assert.equal(await p.evaluate(() => gl.getError()), 0);
  };
  await seek(50);
  assert.equal(await p.locator("#verse").evaluate((e) => +e.style.opacity), 1);
  const alignment = await p.evaluate(() => {
    const [w, h, top] = gl.getUniform(sky.obj, sky.u.shot);
    const [x, y] = gl.getUniform(sky.obj, sky.u.lightPos);
    return [x, top + h * 0.213 - (0.5 - y)];
  });
  console.log("Star centre and roof separation", alignment);
  assert(
    Math.abs(alignment[0]) < 0.001 &&
      alignment[1] > 0.04 &&
      alignment[1] < 0.13,
  );
  await seek(35);
  await seek(61);
  await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await p.waitForTimeout(450);
  const box = await p.locator("#replay").boundingBox();
  assert(box.y + box.height <= 800);
  await p.goto(preview);
  await p.waitForFunction(() => artReady && auto && t > 0.84);
  await p.evaluate(() => setPlay(false));
  assert.equal(await p.locator("#note").textContent(), msg);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await seek(61);
  await p.evaluate(() => document.querySelector("#replay").click());
  await p.waitForFunction(() => t < 0.01);
  console.log(
    "Letter preview, reverse, overflow, reduced motion and replay passed",
  );
  await p.goto(base + "/#nativity");
  await p.waitForFunction(() => auto && stableReady && t > 0.5);
  assert.deepEqual(errors, []);
  console.log("Direct Nativity URL passed");
  await p.goto(base + "/#blessing");
  await p.waitForFunction(() => artReady && auto && t > 0.84);
  await p.evaluate(() => setPlay(false));
  await seek(61);
  assert(await p.locator("#note").isHidden());
  assert.equal(await p.locator("#recipient").innerText(), "friend");
  assert.deepEqual(errors, []);
  console.log("Direct blessing URL passed");
} finally {
  await b.close();
}
