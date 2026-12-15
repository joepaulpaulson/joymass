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
export function arrange(ctx: AudioContext) {
  const beat = 0.39,
    rate = ctx.sampleRate;
  const buf = ctx.createBuffer(1, Math.ceil(150 * beat * rate), rate),
    data = buf.getChannelData(0);
  function note(pitch: number, start: number, amp: number) {
    const step = (2 * Math.PI * 261.626 * 2 ** (pitch / 12)) / rate;
    for (
      let i = 0, j = Math.round(start * beat * rate);
      i < rate * 4 && j < data.length;
      i++, j++
    ) {
      const t = i / rate,
        x = i * step;
      data[j] +=
        amp *
        (1 - Math.exp(-t * 32)) *
        Math.exp(-1.45 * t) *
        (Math.sin(x) +
          0.32 * Math.sin(2.001 * x) +
          0.12 * Math.sin(3 * x) +
          0.16 * Math.sin(0.998 * x));
    }
  }
  let time = 0;
  for (const [n, d] of melody) {
    note(n, time, 0.24);
    time += d;
  }
  chords.forEach((n, i) => {
    note(n - 24, i * 6, 0.105);
    note(n - 17, i * 6 + 2, 0.065);
    note(n - 8, i * 6 + 4, 0.05);
  });
  const source = ctx.createBufferSource(),
    gain = ctx.createGain();
  source.buffer = buf;
  source.loop = true;
  gain.gain.value = 0;
  source.connect(gain).connect(ctx.destination);
  source.start();
  return gain;
}
