// Reuse the creator's Unicode validation. Only plain text is ever inserted.
const letter = document.getElementById("letter");
let encodedGreeting = "";
function renderBlessing() {
  const url = new URL(location.href);
  if (!url.hash && !url.search) url.hash = $("personal").textContent;
  const values = read(url);
  encodedGreeting = new URLSearchParams(values).toString();
  $("recipient").textContent = values.to || "friend";
  $("note").hidden = !values.message;
  $("note").textContent = values.message;
  $("closing").hidden = !values.from;
  $("sender").textContent = values.from;
}
renderBlessing();
window.addEventListener("hashchange", renderBlessing);
let music;
$("sound").onclick = async () => {
  try {
    if (!music) {
      const ctx = new AudioContext();
      music = { ctx, gain: arrange(ctx), playing: false };
    }
    await music.ctx.resume();
    music.playing = !music.playing;
    music.gain.gain.setTargetAtTime(
      music.playing ? 0.48 : 0,
      music.ctx.currentTime,
      0.28,
    );
    $("sound").setAttribute("aria-pressed", String(music.playing));
    $("soundLabel").textContent = music.playing ? "Sound on" : "Sound off";
  } catch {
    $("soundLabel").textContent = "Audio unavailable";
  }
};
