const $ = (id) => document.getElementById(id),
  main = document.querySelector("main"),
  canvas = document.querySelector("canvas");
const original = "<!doctype html>" + document.documentElement.outerHTML;
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
canvas.addEventListener("webglcontextlost", (e) => {
  e.preventDefault();
  message("Graphics interrupted. Waiting to reconnect…");
});
canvas.addEventListener("webglcontextrestored", () => location.reload());
const gl = canvas.getContext("webgl", {
  alpha: false,
  antialias: false,
  depth: false,
});
function message(s) {
  $("notice").textContent = s;
}
if (!gl) {
  message(
    "Enable hardware acceleration in Chrome or Edge and reopen this study.",
  );
  throw Error("WebGL unavailable");
}
function program(vertex, frag) {
  const obj = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, frag],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(obj, shader);
  }
  gl.bindAttribLocation(obj, 0, "seed");
  gl.linkProgram(obj);
  if (!gl.getProgramParameter(obj, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(obj));
  const uniforms = {};
  for (let i = 0; i < gl.getProgramParameter(obj, gl.ACTIVE_UNIFORMS); i++) {
    const name = gl.getActiveUniform(obj, i).name;
    uniforms[name] = gl.getUniformLocation(obj, name);
  }
  return { obj, u: uniforms };
}
const sky = program(
  "attribute vec2 seed;void main(){gl_Position=vec4(seed,0.,1.);}",
  $("sky").textContent,
);
const dots = program($("field").textContent, $("dots").textContent);
function buffer(data) {
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
  return b;
}
let seed = 941;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const quad = buffer([-1, -1, 3, -1, -1, 3]),
  points = [];
for (let i = 0; i < 5100; i++)
  points.push(rand() * 2.8 - 1.4, rand() * 1.3 - 0.53, rand(), rand());
const stars = buffer(points);
gl.enableVertexAttribArray(0);
function texture(unit, wrap) {
  gl.activeTexture(unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (let key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, key, wrap);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
}
texture(gl.TEXTURE0, gl.REPEAT);
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.LUMINANCE,
  256,
  256,
  0,
  gl.LUMINANCE,
  gl.UNSIGNED_BYTE,
  Uint8Array.from({ length: 65536 }, () => rand() * 256),
);
texture(gl.TEXTURE1, gl.CLAMP_TO_EDGE);
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.RGBA,
  1,
  1,
  0,
  gl.RGBA,
  gl.UNSIGNED_BYTE,
  new Uint8Array(4),
);
// Upload the painted horizon once. The selected sky stays on unit 1.
texture(gl.TEXTURE2, gl.CLAMP_TO_EDGE);
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.RGBA,
  1,
  1,
  0,
  gl.RGBA,
  gl.UNSIGNED_BYTE,
  new Uint8Array(4),
);
const town = new Image();
let ready = false;
town.onload = () => {
  gl.activeTexture(gl.TEXTURE2);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, town);
  ready = true;
};
town.onerror = () =>
  message(
    "The landscape could not be decoded. Try a recent version of Chrome or Edge.",
  );
town.src = "data:image/webp;base64,SCENERY";
// Foreground and midground are projected independently.
texture(gl.TEXTURE5, gl.CLAMP_TO_EDGE);
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.RGBA,
  1,
  1,
  0,
  gl.RGBA,
  gl.UNSIGNED_BYTE,
  new Uint8Array(4),
);
const road = new Image();
let roadReady = false;
road.onload = () => {
  gl.activeTexture(gl.TEXTURE5);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, road);
  roadReady = true;
};
road.onerror = () =>
  message("Could not open the road painting. Please reload the preview.");
road.src = "data:image/webp;base64,ROAD_IMAGE";
texture(gl.TEXTURE7, gl.CLAMP_TO_EDGE);
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.RGBA,
  1,
  1,
  0,
  gl.RGBA,
  gl.UNSIGNED_BYTE,
  new Uint8Array(4),
);
let stableReady = false;
const stable = new Image();
stable.onload = () => {
  gl.activeTexture(gl.TEXTURE7);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, stable);
  stableReady = true;
};
stable.onerror = () =>
  message("The Nativity artwork could not load. Scroll to read your blessing.");
stable.src = "data:image/webp;base64,MANGER_IMAGE";
// Generate the tileable noise once. Consecutive depth slices share samples.
texture(gl.TEXTURE3, gl.REPEAT);
const volume = new Uint8Array(2 * 65536);
for (let i = 0; i < 65536; i++) volume[2 * i] = rand() * 256;
for (let i = 0; i < 65536; i++)
  volume[2 * i + 1] =
    volume[2 * (((i + 37) & 255) + (((i >> 8) + 17) & 255) * 256)];
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.LUMINANCE_ALPHA,
  256,
  256,
  0,
  gl.LUMINANCE_ALPHA,
  gl.UNSIGNED_BYTE,
  volume,
);
// Keep the volume pass separate so the type and diffraction spikes stay sharp.
const clouds = program(
  "attribute vec2 seed;void main(){gl_Position=vec4(seed,0.,1.);}",
  $("clouds").textContent,
);
const target = gl.createFramebuffer();
texture(gl.TEXTURE4, gl.CLAMP_TO_EDGE);
const cloudMap = gl.getParameter(gl.TEXTURE_BINDING_2D);
// Closing illustration and mid-flight clouds never appear together.
texture(gl.TEXTURE4, gl.CLAMP_TO_EDGE);
const printTexture = gl.getParameter(gl.TEXTURE_BINDING_2D);
const art = new Image();
let artReady = false;
art.onload = () => {
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, printTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
  gl.bindTexture(gl.TEXTURE_2D, cloudMap);
  artReady = true;
};
art.src = "data:image/webp;base64,PRINT_IMAGE";
let cw, ch;
texture(gl.TEXTURE6, gl.CLAMP_TO_EDGE);
gl.texImage2D(
  gl.TEXTURE_2D,
  0,
  gl.RGBA,
  gl.RGBA,
  gl.UNSIGNED_BYTE,
  ridgeMatte(),
);
function sizeClouds() {
  const factor = Math.min(
    1,
    Math.sqrt(165000 / (canvas.width * canvas.height)),
  );
  cw = Math.round(canvas.width * factor);
  ch = Math.round(canvas.height * factor);
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(gl.TEXTURE_2D, cloudMap);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    cw,
    ch,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    null,
  );
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(
    gl.FRAMEBUFFER,
    gl.COLOR_ATTACHMENT0,
    gl.TEXTURE_2D,
    cloudMap,
    0,
  );
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}

LETTER_SOURCE;
let photoAspect = 0,
  photoData = $("image").textContent;
function usePhoto(uri) {
  const img = new Image();
  img.onload = () => {
    if (
      Math.max(img.width, img.height) > gl.getParameter(gl.MAX_TEXTURE_SIZE)
    ) {
      message("Please use a smaller sky image.");
      return;
    }
    gl.activeTexture(gl.TEXTURE1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    photoAspect = img.width / img.height;
    photoData = uri;
    message("");
    restart();
  };
  img.onerror = () => message("Please use a PNG, JPEG or WebP file.");
  img.src = uri;
}
function take(file) {
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type))
    return message("Please use a PNG, JPEG or WebP file.");
  const r = new FileReader();
  r.onload = () => usePhoto(r.result);
  r.readAsDataURL(file);
}
$("load").onclick = () => $("choose").click();
$("choose").onchange = (e) => take(e.target.files[0]);
window.ondragover = (e) => e.preventDefault();
window.ondrop = (e) => {
  e.preventDefault();
  take(e.dataTransfer.files[0]);
};
$("save").onclick = () => {
  const doc = original
    .replace(
      /(<script type="text\/plain" id="image">)[^<]*/,
      (_, tag) => tag + photoData,
    )
    .replace(
      /(<script type="text\/plain" id="personal">)[^<]*/,
      (_, tag) => tag + encodedGreeting,
    );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([doc], { type: "text/html" }));
  a.download = "Joymass-Bethlehem.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
};
function fit() {
  const scale = Math.min(
    devicePixelRatio,
    1.5,
    Math.sqrt(2200000 / (innerWidth * innerHeight)),
  );
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  sizeClouds();
  gl.viewport(0, 0, canvas.width, canvas.height);
}
fit();
window.onresize = fit;
const smooth = (a, b, v) => {
  const q = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return q * q * (3 - 2 * q);
};
let last = performance.now(),
  age = 0,
  t = 0,
  auto = false,
  px = 0,
  py = 0,
  mx = 0,
  my = 0,
  idle = 0;
function setPlay(state) {
  auto = state;
  $("play").textContent = auto
    ? "Ⅱ　Pause"
    : t > 0.997
      ? "▷　Replay"
      : "▷　Play";
}
function restart() {
  age = 0;
  t = 0;
  idle = 0;
  scrollTo(0, 0);
  setPlay(false);
}
function play() {
  if (!auto && t > 0.997) restart();
  setPlay(!auto);
  idle = 0;
}
$("play").onclick = play;
const arrivalTime = 19,
  overlookTime = 35,
  duration = 61;
function scrollRange() {
  return innerHeight * 14.1;
}
let overflow = 0;
function measureLetter() {
  overflow = Math.max(0, Math.ceil(letter.offsetHeight - innerHeight));
  document.body.style.height = scrollRange() + innerHeight + overflow + "px";
}
measureLetter();
new ResizeObserver(measureLetter).observe(letter);
window.addEventListener("resize", () => {
  measureLetter();
  if (t > 0.01 && !auto) scrollTo(0, t * scrollRange());
});
$("replay").onclick = () => {
  restart();
  $("play").focus({ preventScroll: true });
};
$("arrival").onclick = () => {
  t = 32.5 / duration;
  age = Math.max(age, 5);
  scrollTo(0, scrollRange() * t);
  idle = 2;
  setPlay(true);
};
function followShortcut() {
  if (location.hash === "#nativity") $("arrival").click();
  if (location.hash === "#blessing") {
    t = 51.8 / duration;
    age = 5;
    idle = 4;
    scrollTo(0, t * scrollRange());
    setPlay(true);
  }
}
followShortcut();
window.addEventListener("hashchange", followShortcut);
$("road").onclick = () => {
  t = arrivalTime / duration;
  age = Math.max(age, 5);
  scrollTo(0, t * scrollRange());
  idle = 2;
  setPlay(true);
};
$("again").onclick = restart;
$("fullscreen").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
onwheel = ontouchstart = () => setPlay(false);
onkeydown = (e) => {
  if (e.key.toLowerCase() === "h") main.classList.toggle("clean");
  if (e.key === "Escape") main.classList.remove("clean");
  if (
    e.target.tagName === "BUTTON" &&
    e.key === " " &&
    !main.classList.contains("clean")
  )
    return;
  if (e.key === " ") {
    e.preventDefault();
    play();
  } else if (
    e.key.startsWith("Arrow") ||
    ["PageUp", "PageDown", "End", "Home"].includes(e.key)
  )
    setPlay(false);
};
onpointermove = (e) => {
  mx = e.clientX / innerWidth - 0.5;
  my = 0.5 - e.clientY / innerHeight;
  idle = 0;
  main.classList.remove("quiet");
};
document.onmouseleave = () => {
  mx = my = 0;
};
history.scrollRestoration = "manual";
const stanzas = [...letter.querySelectorAll("[data-entry]")];
const phrases = [...document.querySelectorAll("h1 span,p span")];
function frame(now) {
  const dt = Math.max(0, Math.min(0.24, (now - last) * 0.001));
  last = now;
  age += dt;
  idle += dt;
  const still = reduced.matches;
  const range = scrollRange();
  if (auto) {
    if (still || age > 4.6 || t > 0.001) t = Math.min(1, t + dt / duration);
    scrollTo(0, range * t);
    if (t >= 1) setPlay(false);
  } else
    t +=
      (Math.min(1, scrollY / range) - t) * (still ? 1 : 1 - Math.exp(-dt * 8));
  if (!auto && t > 0.997 !== $("play").textContent.includes("Replay"))
    setPlay(false);
  main.classList.toggle("quiet", idle > 3 && t > 0.02);
  px += (mx - px) * dt * 3;
  py += (my - py) * dt * 3;
  const descent = Math.min(1, (t * duration) / arrivalTime);
  const move = roadReady
    ? Math.min(
        1,
        Math.max(
          0,
          (t * duration - arrivalTime) / (overlookTime - arrivalTime),
        ),
      )
    : 0;
  const seconds = t * duration;
  const leave = stableReady ? smooth(35.1, 40.3, seconds) : 0;
  const opening = stableReady ? smooth(38.25, 43, seconds) : 0;
  const approachLight = smooth(40.75, 46.7, seconds);
  const scripture =
    smooth(46.8, 49.2, seconds) * (1 - smooth(52, 54.3, seconds));
  const finalLight = smooth(53.15, 56.8, seconds);
  const inkTime = still ? 1 : smooth(54.35, 59, seconds);
  main.classList.toggle("ending", seconds > 55.5);
  gl.activeTexture(gl.TEXTURE4);
  gl.bindTexture(
    gl.TEXTURE_2D,
    finalLight > 0 && artReady ? printTexture : cloudMap,
  );
  const letterIn = smooth(56, 60.65, seconds);
  const shift = still ? 0 : leave;
  const travel = still ? (move < 0.32 ? 0 : 1) : move;
  const intro = still
    ? 1
    : Math.max(smooth(0.05, 2.3, age), smooth(0, 0.085, descent));
  const time = still ? 4 : age;
  const scene = ready ? descent : 0;
  const aspect = canvas.width / canvas.height;
  const push = still ? 0 : smooth(0, 0.83, descent);
  const flight = still ? 0 : smooth(0.12, 0.8, descent);
  const descend = smooth(0.14, 0.68, descent);
  const approach = still ? 0 : smooth(0.5, 1, descent);
  const sway = still ? 0 : px * 0.016,
    rise = still ? 0 : py * 0.012;
  // Settle into the same valley. The star and the town share the same
  // bearing so the viewer always has a visual point of reference.
  const close = smooth(0.01, 0.92, travel);
  const pan = smooth(0.085, 0.76, travel);
  const tilt = smooth(0.03, 0.53, travel);
  const baseTownX = still
    ? 0.765
    : 0.74 +
      0.027 * descend -
      0.032 * approach +
      sway / aspect +
      0.051 * pan -
      0.014 * close;
  const baseTownY = still
    ? 0.34
    : 0.065 +
      0.205 * descend +
      0.083 * approach +
      rise +
      0.043 * tilt -
      0.012 * close;
  const townX = baseTownX - shift * 0.272;
  const townY = baseTownY - shift * 0.86;
  const width =
    Math.max(1.01, 1.78 / aspect) *
    (still ? 1.14 : 1.018 + 0.21 * approach + 0.148 * close);
  const height = (width * aspect) / 1.777;
  const cloudWeight = still
    ? 0
    : smooth(0.08, 0.32, descent) * (1 - smooth(0.56, 0.86, descent));
  const initialX =
    (still
      ? 0.265
      : 0.267 * smooth(0.12, 0.83, descent) -
        0.032 * approach +
        0.051 * pan -
        0.014 * close) *
      aspect +
    sway * 0.4;
  const initialY = still
    ? 0.259
    : 0.163 +
      0.141 * smooth(0.02, 0.55, descent) -
      0.057 * smooth(0.58, 0.99, descent) +
      0.047 * tilt -
      0.021 * close +
      rise * 0.4;
  // Match the peak at (861,200) throughout the approach. Pitch up past
  // the hillside before settling, then close the distance in the lamplight.
  const closeUp = still ? 1 : smooth(41.25, 50, seconds);
  const plateH =
    Math.min(1.135, Math.max(1.025, aspect * 0.616)) + 0.038 * closeUp;
  const plateW = (plateH * 1.777) / aspect;
  const topOffset = 1 - plateH + 0.065 * closeUp;
  const heightOffset = still ? 0 : 0.88 * (1 - smooth(37.6, 42.3, seconds));
  const top = topOffset + heightOffset;
  const lock = smooth(37.7, 42.3, seconds);
  const peak = topOffset + 0.213 * plateH;
  const landing = 0.5 - Math.max(0.092, peak - 0.09);
  const tiltToStar = still ? 0 : 0.157 * Math.sin(Math.PI * leave);
  const printWidth = Math.min(0.94, 1.79 / aspect);
  const printHeight = (printWidth * aspect) / 2;
  const printLeft = 0.73 - 0.703 * printWidth;
  const printTop = 0.515 - 0.5 * printHeight;
  const starX = printLeft + 0.518 * printWidth;
  const starY = printTop + 0.158 * printHeight;
  const lightX = initialX * (1 - leave) + aspect * (starX - 0.5) * finalLight;
  const lightY =
    (initialY - tiltToStar) * (1 - lock) +
    landing * lock +
    (0.5 - starY - landing) * finalLight;
  const x = lightX,
    y = lightY - 0.163 * (1 + 0.13 * push);
  const roadWidth = Math.max(1.08, 1.86 / aspect) * (1 + 0.062 * close);
  const roadHeight = (roadWidth * aspect) / 1.777;
  // Track left behind the overlook. The close plane has a larger baseline
  // than the valley. Project it without stretching the shepherd on wider screens.
  const ridgeHeight = 1.145 - 0.113 * pan + 0.045 * close;
  const ridgeWidth = (ridgeHeight * 1.777) / aspect;
  const focusX = 0.188 + 0.012 * tilt - 0.018 * close;
  const ridgeX =
    Math.min(-0.006, focusX - 0.215 * ridgeWidth) -
    (1 - pan) * 0.42 * ridgeWidth +
    (sway * 1.82) / aspect -
    shift * 0.69;
  const ridgeY = -0.036 - 0.075 * (1 - pan) + rise * 2.1 - shift * 0.96;
  const brightness = still
    ? 1
    : intro *
      (0.94 +
        0.04 * Math.sin(time * 1.19) +
        0.18 * Math.exp(-Math.pow((age - 2.05) * 1.8, 2)));
  function begin({ obj, u }, b, size) {
    gl.useProgram(obj);
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    gl.uniform2f(u.res, canvas.width, canvas.height);
    gl.uniform2f(u.look, x, y);
    gl.uniform2f(u.lightPos, lightX, lightY);
    gl.uniform1f(u.age, time);
    gl.uniform1f(u.push, push);
    gl.uniform1f(u.progress, scene);
    gl.uniform4f(u.shot, plateW, plateH, top, opening);
    gl.uniform3f(u.cues, approachLight, finalLight, scripture);
    gl.uniform1f(u.travel, travel);
    gl.uniform4f(u.ridge, ridgeX, ridgeY, ridgeWidth, ridgeHeight);
    gl.uniform1i(u.matte, 6);
    gl.uniform1f(u.cloudWeight, cloudWeight);
    gl.uniform2f(u.village, townX, townY);
    gl.uniform2f(u.plateSize, width, height);
    gl.uniform1i(u.cloudMap, 4);
  }
  gl.disable(gl.BLEND);
  if (cloudWeight > 0) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.viewport(0, 0, cw, ch);
    gl.useProgram(clouds.obj);
    const u = clouds.u;
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(u.volume, 3);
    gl.uniform1f(u.age, time);
    gl.uniform1f(u.flight, flight);
    gl.uniform2f(u.lightPos, lightX, lightY);
    gl.uniform2f(u.res, cw, ch);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
  }
  begin(sky, quad, 2);
  gl.uniform4f(sky.u.printBox, printLeft, printTop, printWidth, printHeight);
  gl.uniform1f(sky.u.inkTime, artReady ? inkTime : -1);
  gl.uniform1i(sky.u.stable, 7);
  gl.uniform1i(sky.u.hills, 2);
  gl.uniform1i(sky.u.road, 5);
  gl.uniform2f(sky.u.roadSize, roadWidth, roadHeight);

  gl.uniform1i(sky.u.noiseTex, 0);
  gl.uniform1i(sky.u.photo, 1);
  gl.uniform1f(sky.u.photoAspect, photoAspect);
  gl.uniform1f(sky.u.brightness, brightness);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  begin(dots, stars, 4);
  gl.uniform1f(dots.u.density, canvas.width / innerWidth);
  gl.drawArrays(gl.POINTS, 0, points.length / 4);
  const reveal = [
    still ? 1 : smooth(1.25, 2.8, age),
    still ? 1 : smooth(2.1, 3.9, age),
    smooth(0.58, 0.74, descent),
    smooth(0.66, 0.83, descent),
    smooth(0.57, 0.735, move),
    smooth(0.645, 0.82, move),
  ];
  phrases.forEach((el, i) => {
    const out =
      i < 2
        ? smooth(0.08 + i * 0.025, 0.26 + i * 0.025, descent)
        : i < 4
          ? smooth(0.025, 0.183, move)
          : smooth(34.35, 36.2, seconds);
    el.style.opacity = reveal[i] * (1 - out);
    el.style.transform =
      "translateY(" + (still ? 0 : 16 * (1 - reveal[i]) - 32 * out) + "px)";
  });
  $("verse").style.opacity = scripture;
  letter.style.opacity = still ? letterIn : smooth(55.4, 56.5, seconds);
  letter.inert = letterIn < 0.75;
  const extra = Math.min(overflow, Math.max(0, scrollY - range));
  letter.style.transform = "translateY(" + -extra + "px)";
  for (const item of stanzas) {
    const start = Number(item.dataset.entry);
    const amount = still ? 1 : smooth(start, start + 1.22, seconds);
    item.style.opacity = amount;
    item.style.transform = "translateY(" + (1 - amount) * 10 + "px)";
  }
  $("guide").style.visibility = t > 0.05 ? "hidden" : "visible";
  $("track").style.width = 100 * t + "%";
  requestAnimationFrame(frame);
}
if (photoData) usePhoto(photoData);
requestAnimationFrame(frame);
