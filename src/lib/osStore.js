"use client";

import { useSyncExternalStore } from "react";

// Tiny shared store between the DOM and the WebGL scene.
// High-frequency values (sectionFloat, mouse, fps) are mutated in place and
// read by rAF loops; only discrete changes go through `set` and re-render.
const initial = {
  section: 0,
  sectionFloat: 0,
  progress: 0,
  mouse: { x: 0, y: 0 },
  fps: 0,
  hyper: false,
  terminalOpen: false,
  webgl: true,
  traveling: false,
  hoverTech: null,
  quality: "",
};

const state = { ...initial, mouse: { ...initial.mouse } };
const listeners = new Set();

export const os = {
  state,
  set(patch) {
    let changed = false;
    for (const k in patch) {
      if (state[k] !== patch[k]) {
        state[k] = patch[k];
        changed = true;
      }
    }
    if (changed) listeners.forEach((l) => l());
  },
  subscribe(l) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useOs(selector) {
  return useSyncExternalStore(
    os.subscribe,
    () => selector(state),
    () => selector(initial)
  );
}
