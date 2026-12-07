"use client";

import { useEffect, useRef } from "react";
import { os } from "@/lib/osStore";
import { sfx } from "@/lib/sound";

// Maps window.scrollY onto a float "section index" (0 = hero centered,
// 1 = about centered, …) so the camera arrives at each 3D object exactly
// when its section sits in the middle of the viewport.
export function useScrollTracker() {
  useEffect(() => {
    let anchors = [];
    let raf = 0;

    const measure = () => {
      const vh = window.innerHeight;
      anchors = [...document.querySelectorAll("[data-section]")].map((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        // first section anchors at 0; the rest when their center is centered,
        // clamped so the last one is reachable at the very bottom.
        return Math.max(0, top + Math.min(r.height, vh) / 2 - vh / 2);
      });
      const maxScroll = document.documentElement.scrollHeight - vh;
      if (anchors.length) anchors[anchors.length - 1] = Math.min(anchors[anchors.length - 1], maxScroll);
      update();
    };

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      let f = 0;
      if (anchors.length > 1) {
        if (y <= anchors[0]) f = 0;
        else if (y >= anchors[anchors.length - 1]) f = anchors.length - 1;
        else {
          for (let i = 0; i < anchors.length - 1; i++) {
            if (y < anchors[i + 1]) {
              f = i + (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i]);
              break;
            }
          }
        }
      }
      os.state.sectionFloat = f;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      os.state.progress = max > 0 ? y / max : 0;
      os.set({ section: Math.round(f) });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    let mraf = 0;
    const scheduleMeasure = () => {
      if (!mraf) mraf = requestAnimationFrame(() => ((mraf = 0), measure()));
    };
    const ro = new ResizeObserver(scheduleMeasure);
    ro.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleMeasure);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(mraf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleMeasure);
    };
  }, []);
}

// Normalized mouse (-1..1) → store + CSS vars (--mx/--my) for cheap DOM parallax.
// The vars are written only on .mouse-layer elements: setting them on <html>
// would invalidate styles for the whole document on every pointer move.
export function useMouse() {
  useEffect(() => {
    let raf = 0;
    let x = 0, y = 0;
    let layers = [];
    const collect = () => (layers = [...document.querySelectorAll(".mouse-layer")]);
    collect();
    const apply = () => {
      raf = 0;
      os.state.mouse.x = x;
      os.state.mouse.y = y;
      const mx = x.toFixed(3), my = y.toFixed(3);
      for (const el of layers) {
        el.style.setProperty("--mx", mx);
        el.style.setProperty("--my", my);
      }
    };
    const onMove = (e) => {
      if (e.pointerType !== "mouse") return; // touch: no parallax work at all
      x = (e.clientX / window.innerWidth) * 2 - 1;
      y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!layers.length || !layers[0].isConnected) collect();
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);
}

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

export function useKonami(onUnlock) {
  const cb = useRef(onUnlock);
  useEffect(() => {
    cb.current = onUnlock;
  });
  useEffect(() => {
    let i = 0;
    const onKey = (e) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = k === KONAMI[i] ? i + 1 : k === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        i = 0;
        cb.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
}

// Soft hover tick on every link/button/tab (mouse only), via one delegated
// listener. The AudioContext is unlocked on the first click/keypress.
export function useSoundFx() {
  useEffect(() => {
    const unlock = () => sfx.unlock();
    const SEL = "a, button, [role=tab], .stack-tile";
    let lastEl = null;
    let lastHover = 0;
    const onOver = (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest?.(SEL);
      if (!el || el === lastEl) return;
      lastEl = el;
      const now = performance.now();
      if (now - lastHover < 40 || el.disabled) return;
      lastHover = now;
      sfx.hover();
    };
    const onOut = (e) => {
      if (lastEl && !lastEl.contains(e.relatedTarget)) lastEl = null;
    };
    window.addEventListener("pointerdown", unlock, true);
    window.addEventListener("keydown", unlock, true);
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);
}
