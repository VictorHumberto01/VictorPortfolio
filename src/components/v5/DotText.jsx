"use client";

import { useEffect, useRef } from "react";
import { CELL, createCursorLight, createDots, displayFont, dissolveOrder, emboss, light, onPointer, pointer, reducedMotion, textMask } from "./engine";

const PRINT_MS = 900;
const SWAP_MS = 520;

/**
 * Text made of dots, embossed like a stone slab and lit by the cursor.
 * Prints itself in the first time it scrolls into view; when `lines` change,
 * the new text dissolves over the old one.
 */
export default function DotText({ lines, className = "", label }) {
  const wrap = useRef(null);
  const canvasRef = useRef(null);
  const api = useRef(null);
  const key = lines.join("\n");

  useEffect(() => {
    const el = wrap.current, canvas = canvasRef.current;
    if (!el || !canvas) return;
    const reduced = reducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = 0, rows = 0, dots, E, out, prev, order, family;
    let shown = false, printStart = 0, swapStart = 0;
    let visible = false, raf = 0, disposed = false, prevT = 0;
    let text = null;
    const cursor = createCursorLight();

    const kick = () => {
      if (!raf && visible && !disposed && dots) raf = requestAnimationFrame(frame);
    };

    const build = () => {
      if (!family || !cols || !text) return;
      E = emboss(textMask(text, cols, rows, family), cols, rows, 2, 6);
    };

    const setup = () => {
      const r = el.getBoundingClientRect();
      const c = Math.floor(r.width / CELL), ro = Math.floor(r.height / CELL);
      if (!c || !ro || (c === cols && ro === rows)) return;
      cols = c;
      rows = ro;
      dots = createDots(canvas, cols, rows, { dpr });
      out = new Float32Array(cols * rows);
      prev = null;
      order = dissolveOrder(cols, rows, 5, 0.45);
      build();
      kick();
    };

    function frame(now) {
      raf = 0;
      if (!E) return;
      let again = false;
      const dt = Math.min((now - (prevT || now)) / 1000, 0.05) || 1 / 60;
      prevT = now;
      const r = canvas.getBoundingClientRect();
      const near =
        !reduced &&
        pointer.active && pointer.x > r.left - 240 && pointer.x < r.right + 240 && pointer.y > r.top - 240 && pointer.y < r.bottom + 240;
      const inside = near && pointer.x >= r.left && pointer.x < r.right && pointer.y >= r.top && pointer.y < r.bottom;
      // the cursor's light eases in, follows, and fades back out when it leaves
      if (cursor.step(near ? { x: (pointer.x - r.left) / CELL, y: (pointer.y - r.top) / CELL } : null, inside, dt, 7)) again = true;
      const c = cursor.s;
      light(E, out, c.x, c.y, c.w);

      // print-in on first view, then dissolve between texts
      let gate, p = 1;
      if (!shown) {
        shown = true;
        printStart = now;
      }
      const tp = reduced ? 1 : Math.min((now - printStart) / PRINT_MS, 1);
      if (tp < 1) {
        gate = order;
        p = tp;
        again = true;
      }
      let field = out;
      if (prev && !reduced) {
        const sp = Math.min((now - swapStart) / SWAP_MS, 1);
        if (sp < 1) {
          field = new Float32Array(out.length);
          for (let k = 0; k < out.length; k++) field[k] = order[k] < sp ? out[k] : prev[k];
          again = true;
        } else prev = null;
      }
      dots.draw(field, { gate, p, accent: c.r > 0.3 ? { x: c.x, y: c.y, r: c.r } : null });
      if (again) kick();
      else prevT = 0;
    }

    api.current = {
      set(lines) {
        const same = text && text.join("\n") === lines.join("\n");
        if (same) return;
        if (text && out && shown) prev = out.slice();
        text = lines;
        swapStart = performance.now();
        build();
        kick();
      },
    };
    api.current.set(lines);

    displayFont().then((f) => {
      if (disposed) return;
      family = f;
      build();
      kick();
    });

    const ro = new ResizeObserver(setup);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    const unsub = onPointer(() => kick());
    setup();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unsub();
      api.current = null;
    };
    // the canvas lives for the component's lifetime; text changes go through api.set
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    api.current?.set(key.split("\n"));
  }, [key]);

  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`} role="img" aria-label={label ?? lines.join(" ")}>
      <canvas ref={canvasRef} className="absolute left-0 top-0 block" aria-hidden="true" />
    </div>
  );
}
