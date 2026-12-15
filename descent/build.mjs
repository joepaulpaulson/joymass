import { createHash } from "node:crypto";
import { stripTypeScriptTypes } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join, resolve } from "node:path";
const here = fileURLToPath(new URL(".", import.meta.url));
const root = resolve(here, "..");
const output = process.argv[2] || join(root, "dist", "road");
const read = (name, encoding = "utf8") =>
  readFileSync(join(here, name), encoding);
let html = read("page.html");
function inlineTypescript(source) {
  return stripTypeScriptTypes(read(source)).replace(
    /export (const|function) /g,
    "$1 ",
  );
}
html = html
  .replace("GREETING_SOURCE", () => inlineTypescript("../src/greeting.ts"))
  .replace("SCORE_SOURCE", () => inlineTypescript("../src/arrangement.ts"));
html = html.replace("LETTER_CSS", () => read("letter.css"));
html = html.replace(
  "SCRIPT_FONT",
  read(
    "../node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2",
    "base64",
  ),
);
for (const [tag, file] of Object.entries({
  PLAYER_SOURCE: "player.js",
  MATTE_SOURCE: "overlook.js",
  SKY_CODE: "sky.frag",
  FIELD_CODE: "field.vert",
  DOTS_CODE: "field.frag",
  CLOUD_CODE: "clouds.frag",
})) {
  html = html.replace(tag, () => read(file));
}
for (const [tag, f] of [
  ["REGULAR_FONT", "normal"],
  ["ITALIC_FONT", "italic"],
]) {
  html = html.replace(
    tag,
    read(
      "../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-" +
        f +
        ".woff2",
      "base64",
    ),
  );
}
html = html
  .replace("SHELTER_SHADER", () => read("shelter.glsl"))
  .replace("LETTER_SOURCE", () => read("letter.js"))
  .replace("PRINT_SHADER", () => read("engraving.glsl"))
  .replace("ROAD_SHADER", () => read("road.glsl"));
// The hosted edition fetches cacheable WebPs separately. Keep the standalone
// experiment self-contained when built directly via npm run descent.
for (const [tag, file] of Object.entries({
  SCENERY: "hills",
  ROAD_IMAGE: "overlook",
  MANGER_IMAGE: "manger",
  PRINT_IMAGE: "engraving",
})) {
  const prefix = "data:image/webp;base64,";
  const path = "art/" + file + ".webp";
  const src = process.argv[3] === "--hosted"
    ? "./" + path
    : prefix + read("../public/" + path, "base64");
  html = html.replace(prefix + tag, src);
}
html = html.replace(
  "<main>",
  "<!--\n" +
    read("../public/cormorant-garamond-LICENSE.txt") +
    "\n" +
    read("../public/great-vibes-LICENSE.txt") +
    "\n-->\n<main>",
);
mkdirSync(output, { recursive: true });
const [boot, rest] = html.split("// RENDERER");
const [renderer, footer] = rest.split("</script>");
if (process.argv[3] === "--hosted") {
  const hash = createHash("sha256").update(renderer).digest("hex").slice(0, 16);
  const path = "assets/journey-" + hash + ".js";
  writeFileSync(join(output, path), renderer);
  html = boot + `
    if (gl) {
      const script = document.createElement("script");
      script.src = "./${path}";
      script.onerror = stillGreeting;
      document.head.appendChild(script);
    } else stillGreeting();
  </script>` + footer;
} else {
  html = boot + "if (!gl) stillGreeting(); else {" + renderer + "}</script>" + footer;
}
writeFileSync(join(output, "index.html"), html);
