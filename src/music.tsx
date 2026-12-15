import { useRef, useState, useEffect } from "react";
import { arrange } from "./arrangement";
export function Sound() {
  const player = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null),
    [on, set] = useState(false),
    [failed, fail] = useState(false);
  useEffect(
    () => () => {
      void player.current?.ctx.close();
    },
    [],
  );
  async function toggle() {
    try {
      if (!player.current) {
        const ctx = new AudioContext();
        player.current = { ctx, gain: arrange(ctx) };
      }
      const { ctx, gain } = player.current;
      await ctx.resume();
      gain.gain.setTargetAtTime(on ? 0 : 0.63, ctx.currentTime, 0.16);
      set(!on);
    } catch {
      fail(true);
    }
  }
  return (
    <button className="sound" aria-pressed={on} onClick={toggle}>
      <span aria-hidden="true">
        {[5, 12, 18, 9, 14, 5].map((h, i) => (
          <i key={i} style={{ height: h }} />
        ))}
      </span>
      {failed ? "Audio unavailable" : on ? "Sound on" : "Sound off"}
    </button>
  );
}
