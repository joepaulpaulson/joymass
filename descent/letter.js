// Reuse the creator's Unicode validation. Only plain text is ever inserted.
const letter = document.getElementById("letter");
function renderBlessing() {
  const values = read(new URL(location.href));
  $("recipient").textContent = values.to || "friend";
  $("note").hidden = !values.message;
  $("note").textContent = values.message;
  $("closing").hidden = !values.from;
  $("sender").textContent = values.from;
}
renderBlessing();
window.addEventListener("hashchange", renderBlessing);
let music;
let soundPosition = 0;
function updateSound(seconds) {
  if (music?.playing && !document.hidden)
    music.gain.follow(seconds, soundPosition);
  soundPosition = seconds;
}

let fadeTimer;
function audioUnavailable() {
  if (music) music.playing = false;
  $("sound").setAttribute("aria-pressed", "false");
  $("soundLabel").textContent = "Audio unavailable";
}

function syncSound() {
  if (!music) return;
  const { ctx, gain, playing } = music;
  clearTimeout(fadeTimer);
  gain.gain.setTargetAtTime(
    playing ? 0.48 : 0,
    ctx.currentTime,
    playing ? 0.15 : 0.032,
  );
  if (document.hidden) {
    ctx.suspend().catch(audioUnavailable);
  } else if (playing) {
    ctx.resume().catch(audioUnavailable);
  } else {
    fadeTimer = setTimeout(() => ctx.suspend().catch(audioUnavailable), 240);
  }
}
document.addEventListener("visibilitychange", syncSound);
$("sound").onclick = () => {
  try {
    if (!music) {
      const ctx = new AudioContext();
      music = { ctx, gain: arrange(ctx), playing: false };
    }
    music.playing = !music.playing;
    syncSound();
    $("sound").setAttribute("aria-pressed", String(music.playing));
    $("soundLabel").textContent = music.playing ? "Sound on" : "Sound off";
  } catch {
    audioUnavailable();
  }
};
