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
  .replace("MANGER_IMAGE", read("../public/art/manger.webp", "base64"))
  .replace("SHELTER_SHADER", () => read("shelter.glsl"))
  .replace("LETTER_SOURCE", () => read("letter.js"));
html = html
  .replace("PRINT_IMAGE", read("../public/art/engraving.webp", "base64"))
  .replace("PRINT_SHADER", () => read("engraving.glsl"));
html = html.replace("ROAD_SHADER", () => read("road.glsl"));
html = html.replace(
  "ROAD_IMAGE",
  read("../public/art/overlook.webp", "base64"),
);
html = html.replace("SCENERY", read("../public/art/hills.webp", "base64"));
html = html.replace(
  "<main>",
  "<!--\n" +
    read("../public/cormorant-garamond-LICENSE.txt") +
    "\n" +
    read("../public/great-vibes-LICENSE.txt") +
    "\n-->\n<main>",
);
mkdirSync(output, { recursive: true });
writeFileSync(join(output, "index.html"), html);
