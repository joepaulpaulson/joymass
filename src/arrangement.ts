// Silent Night, in C. Pitch is in semitones above middle C, duration in eighths.
const phrase = [
  [7, 3],
  [9, 1],
  [7, 2],
  [4, 6],
];
const rise = [[9, 4], [9, 2], [12, 3], [11, 1], [9, 2], ...phrase];
const melody = [
  ...phrase,
  ...phrase,
  [14, 4],
  [14, 2],
  [11, 6],
  [12, 4],
  [12, 2],
  [7, 6],
  ...rise,
  ...rise,
  [14, 4],
  [14, 2],
  [17, 3],
  [14, 1],
  [11, 2],
  [12, 6],
  [16, 6],
  [12, 3],
  [7, 1],
  [4, 2],
  [7, 3],
  [5, 1],
  [2, 2],
  [0, 12],
];
const chords = [
  0, 0, 0, 0, 7, 7, 0, 0, 5, 5, 0, 0, 5, 5, 0, 0, 7, 7, 0, 0, 0, 7, 0, 0,
];
// The score runs on the audio clock. Only the ambience follows scroll position.
export function arrange(ctx: AudioContext) {
  const bus = ctx.createGain();
  bus.gain.value = 0;
  bus.connect(ctx.destination);
  const piano = ctx.createPeriodicWave([0, 0, 0, 0], [0, 1, 0.26, 0.075]);

  function strike(
    hz: number,
    time: number,
    level: number,
    decay: number,
    keys = false,
  ) {
    const voice = ctx.createOscillator();
    if (keys) voice.setPeriodicWave(piano);
    voice.frequency.value = hz;
    const env = ctx.createGain();
    env.gain.setValueAtTime(0, time);
    env.gain.linearRampToValueAtTime(level, time + 0.035);
    env.gain.exponentialRampToValueAtTime(0.00001, time + decay);
    voice.connect(env).connect(bus);
    voice.start(time);
    voice.stop(time + decay);
  }

  const score: number[][] = [];
  let beat = 0;
  for (const [n, duration] of melody) {
    score.push([beat, n, 0.235]);
    beat += duration;
  }
  chords.forEach((n, i) => {
    score.push(
      [6 * i, n - 24, 0.115],
      [6 * i + 2, n - 17, 0.065],
      [6 * i + 4, n - 8, 0.052],
    );
  });
  score.sort((a, b) => a[0] - b[0]);

  // Queue a short phrase ahead instead of synthesising a minute of PCM on tap.
  let start = ctx.currentTime + 0.04;
  let index = 0;
  function schedule() {
    while (true) {
      const [at, key, volume] = score[index];
      const when = start + at * 0.39;
      if (when > ctx.currentTime + 2) break;
      if (when >= ctx.currentTime - 0.02)
        strike(261.626 * 2 ** (key / 12), when, volume, 5.8, true);
      if (++index === score.length) {
        index = 0;
        start += (beat + 6) * 0.39;
      }
    }
  }
  let timer: number | undefined;
  function syncClock() {
    window.clearInterval(timer);
    if (ctx.state === "running") {
      schedule();
      timer = window.setInterval(schedule, 550);
    }
  }
  ctx.addEventListener("statechange", syncClock);
  syncClock();

  const wind = ctx.createGain();
  wind.gain.value = 0;
  wind.connect(bus);
  const noise = ctx.createBuffer(2, 32000, 8000);
  for (let channel = 0; channel < 2; channel++) {
    const samples = noise.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const breeze = ctx.createBufferSource();
  breeze.buffer = noise;
  breeze.loop = true;
  const air = ctx.createBiquadFilter();
  air.type = "bandpass";
  air.frequency.value = 330;
  air.Q.value = 1.2;
  const gust = ctx.createOscillator();
  gust.frequency.value = 0.085;
  const depth = ctx.createGain();
  depth.gain.value = 95;
  gust.connect(depth).connect(air.frequency);
  breeze.connect(air).connect(wind);
  gust.start();
  breeze.start();

  const cues = [
    [14, 392],
    [39, 261.63],
    [55, 523.25],
  ];
  let lastBell = -Infinity;
  let level = 0;
  function follow(seconds: number, previous: number) {
    const now = ctx.currentTime;
    const target =
      seconds < 13
        ? 0.046
        : seconds < 36
          ? 0.026
          : seconds < 42
            ? 0.036
            : 0.004;
    if (level !== target) {
      wind.gain.setTargetAtTime(target, now, 0.9);
      level = target;
    }
    // Sound one toll on a forward crossing. Ignore seeks and scroll jitter.
    if (seconds <= previous || seconds - previous > 4 || now - lastBell < 5)
      return;
    for (const [cue, hz] of cues) {
      if (previous < cue && seconds >= cue) {
        lastBell = now;
        strike(0.5 * hz, now, 0.047, 7);
        strike(hz, now, 0.075, 6);
        strike(2.006 * hz, now, 0.032, 4.5);
        strike(2.702 * hz, now, 0.012, 2.2);
      }
    }
  }
  return Object.assign(bus, { follow });
}
