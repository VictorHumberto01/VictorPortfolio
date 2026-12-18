"use client";

import { useEffect, useRef } from "react";
import { BAYER, CELL, createCursorLight, createDots, displayFont, emboss, hash3, light, onPointer, pointer, reducedMotion, textMask } from "./engine";

const R = 15; // cursor push radius, in cells

/**
 * The name as a pile of dots. They fly in and assemble on load; the cursor (or
 * a finger) shoves them around, and they spring back. Displaced dots glow in
 * the accent colour.
 */
export default function HeroName({ lines, label }) {
  const wrap = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const el = wrap.current, canvas = canvasRef.current;
    if (!el || !canvas) return;
    const reduced = reducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = 0, rows = 0, cell = CELL, dots, E, lit, family;
    let n = 0, hx, hy, px, py, vx, vy, hk;
    let raf = 0, visible = true, disposed = false, lastKey, prevT = 0;
    const cursor = createCursorLight();
    let touch = null; // active touch point, in client px

    const kick = () => {
      if (!raf && visible && !disposed && dots && n) raf = requestAnimationFrame(frame);
    };

    const build = () => {
      if (!family || !cols) return;
      const mask = textMask(lines, cols, rows, family, { tracking: -0.04, lineGap: 0.86 });
      E = cell < CELL ? emboss(mask, cols, rows, 1, 4) : emboss(mask, cols, rows, 2, 7);
      lastKey = undefined;
      lit = new Float32Array(cols * rows);
      // one particle per covered cell
      const idx = [];
      for (let k = 0; k < mask.length; k++) if (mask[k] > 0.45) idx.push(k);
      n = idx.length;
      hx = new Float32Array(n); hy = new Float32Array(n);
      px = new Float32Array(n); py = new Float32Array(n);
      vx = new Float32Array(n); vy = new Float32Array(n);
      hk = new Int32Array(n);
      for (let i = 0; i < n; i++) {
        const k = idx[i];
        hk[i] = k;
        hx[i] = k % cols;
        hy[i] = (k / cols) | 0;
        if (reduced) {
          px[i] = hx[i];
          py[i] = hy[i];
        } else {
          // start scattered in a wide band, then assemble
          px[i] = hash3(i, 1, 9) * cols;
          py[i] = hy[i] + (hash3(i, 2, 9) - 0.5) * rows * 1.6;
          vx[i] = vy[i] = 0;
        }
      }
      kick();
    };

    const setup = () => {
      const r = el.getBoundingClientRect();
      // narrow screens get a finer grid so the letters stay legible
      cell = r.width < 700 ? 3 : CELL;
      const c = Math.floor(r.width / cell), ro = Math.floor(r.height / cell);
      if (!c || !ro || (c === cols && ro === rows)) return;
      cols = c;
      rows = ro;
      dots = createDots(canvas, cols, rows, { dpr, cell });
      build();
    };

    function frame(now) {
      raf = 0;
      if (!n) return;
      const dt = Math.min((now - (prevT || now)) / 1000, 0.05) || 1 / 60;
      prevT = now;
      const r = canvas.getBoundingClientRect();
      const src = touch ?? (pointer.active ? pointer : null);
      const near = src && src.x > r.left - 300 && src.x < r.right + 300 && src.y > r.top - 300 && src.y < r.bottom + 300;
      const cx = near ? (src.x - r.left) / cell : null;
      const cy = near ? (src.y - r.top) / cell : null;
      // the light follows the cursor and fades back to rest when it leaves
      const lightAnim = cursor.step(near && !reduced ? { x: cx, y: cy } : null, false, dt, 0);
      const c = cursor.s;
      const key = `${c.x.toFixed(2)},${c.y.toFixed(2)},${c.w.toFixed(3)}`;
      if (key !== lastKey) light(E, lit, c.x, c.y, c.w);
      lastKey = key;

      const pushing = near && cx >= -R && cx <= cols + R && cy >= -R && cy <= rows + R && !reduced;
      const R2 = R * R;
      let moving = false;
      const buf = dots.buf;
      buf.fill(0);
      for (let i = 0; i < n; i++) {
        let x = px[i], y = py[i];
        if (pushing) {
          const dx = x - cx, dy = y - cy, d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 1e-4) {
            const d = Math.sqrt(d2), f = (1 - d / R) * 1.9;
            vx[i] += (dx / d) * f;
            vy[i] += (dy / d) * f;
          }
        }
        vx[i] = (vx[i] + (hx[i] - x) * 0.055) * 0.84;
        vy[i] = (vy[i] + (hy[i] - y) * 0.055) * 0.84;
        x += vx[i];
        y += vy[i];
        const off = Math.abs(x - hx[i]) + Math.abs(y - hy[i]);
        const speed = Math.abs(vx[i]) + Math.abs(vy[i]);
        if (off < 0.05 && speed < 0.02) {
          x = hx[i];
          y = hy[i];
          vx[i] = vy[i] = 0;
        } else if (speed > 0.02 || !pushing) moving = true; // resting against the cursor costs nothing
        px[i] = x;
        py[i] = y;

        const gx = Math.round(x), gy = Math.round(y);
        if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) continue;
        const k = gy * cols + gx;
        if (off > 1.5) {
          buf[k] = off > 5 ? dots.accent : dots.accentDim; // knocked loose
          continue;
        }
        const v = lit[hk[i]];
        if (v > BAYER[(gx & 7) + ((gy & 7) << 3)] * 0.92) buf[k] = dots.tone(v);
      }
      dots.flush();
      if (moving || lightAnim) kick();
      else prevT = 0;
    }

    const onTouch = (e) => {
      if (e.pointerType === "mouse") return;
      touch = e.type === "pointerup" || e.type === "pointercancel" ? null : { x: e.clientX, y: e.clientY };
      kick();
    };

    displayFont().then((f) => {
      if (disposed) return;
      family = f;
      build();
    });
    const ro = new ResizeObserver(setup);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    const unsub = onPointer(() => kick());
    canvas.addEventListener("pointerdown", onTouch);
    canvas.addEventListener("pointermove", onTouch);
    canvas.addEventListener("pointerup", onTouch);
    canvas.addEventListener("pointercancel", onTouch);
    setup();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      unsub();
      canvas.removeEventListener("pointerdown", onTouch);
      canvas.removeEventListener("pointermove", onTouch);
      canvas.removeEventListener("pointerup", onTouch);
      canvas.removeEventListener("pointercancel", onTouch);
    };
    // lines are fixed for the hero
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={wrap} className="relative h-full w-full" role="img" aria-label={label}>
      <canvas ref={canvasRef} className="absolute left-0 top-0 block touch-pan-y" aria-hidden="true" />
    </div>
  );
}
