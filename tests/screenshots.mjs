import { chromium } from "playwright";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
p.on("pageerror", (e) => console.log(e));
p.on("console", (e) => {
  if (e.type() === "warning" || e.type() === "error") console.log(e.text());
});
await p.goto("http://localhost:3000/#to=Michael&from=Joseph");
await p.waitForTimeout(650);
for (let n of [0, 23, 47, 76, 100]) {
  await p.evaluate((n) => scrollTo(0, n * 0.06 * innerHeight), n);
  await p.waitForTimeout(250);
  await p.screenshot({ path: "/tmp/joymass-s" + n + ".jpg" });
}
await b.close();
