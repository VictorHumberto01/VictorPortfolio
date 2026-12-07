"use client";

// The only sound on the site: a soft, slightly randomized hover tick,
// synthesized with the Web Audio API (no audio files). The AudioContext is
// created on the first user gesture, since browsers block audio before that.

let ctx = null;
let out = null;

function init() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC({ latencyHint: "interactive" });
  out = ctx.createGain();
  out.gain.value = 0.9;
  out.connect(ctx.destination);
  return ctx;
}

export const sfx = {
  // call from inside a user gesture handler
  unlock() {
    if (!init()) return;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
  },
  hover() {
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.setValueAtTime(2500 + Math.random() * 300, t);
    o.frequency.exponentialRampToValueAtTime(2100, t + 0.035);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.018, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.035);
    o.connect(g);
    g.connect(out);
    o.start(t);
    o.stop(t + 0.05);
  },
};
