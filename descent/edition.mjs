// Build the WebGL edition separately from the original React/GSAP experiment.
import { build } from "vite";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
const outDir = "dist-light";
await build({
  configFile: false,
  base: process.env.JOYMASS_BASE || "/",
  build: { outDir, rolldownOptions: { input: ["create/index.html"] } },
});
execFileSync(process.execPath, ["descent/build.mjs", outDir, "--hosted"]);
const html = readFileSync(join(outDir, "index.html"), "utf8");
const script = html
  .match(/<script>([\s\S]+?)<\/script>/)[1]
  .replace(/\r\n?/g, "\n");
const digest = createHash("sha256").update(script).digest("base64");
const rules = readFileSync("public/_headers", "utf8").replace(
  "default-src 'self';",
  "default-src 'self'; script-src 'self' 'sha256-" +
    digest +
    "'; font-src 'self' data:;",
);
writeFileSync(join(outDir, "_headers"), rules);
