"use client";

import { useEffect, useRef } from "react";
import { CELL, createDots, dissolveOrder, imageField, loadImage, reducedMotion } from "./engine";

// block sizes (CSS px) the image passes through on its way from dots to photo
const STEPS = [24, 12, 6, 3];
const STEP_MS = 65;

/**
 * An image shown as grey dots. When `active` it "resolves": the dots give way
 * to big colour pixels, smaller pixels, then the real image.
 */
export default function DotImage({ src, alt = "", active = false, vignette = 0, className = "" }) {
  const wrap = useRef(null);
  const dotsRef = useRef(null);
  const pixRef = useRef(null);
  const imgRef = useRef(null);
  const state = useRef({ img: null, level: -1, timer: 0 });

  // dots: built once per size, printed in on first view
  useEffect(() => {
    const el = wrap.current, canvas = dotsRef.current;
    if (!el || !canvas) return;
    const reduced = reducedMotion();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cols = 0, rows = 0, dots, field, order, raf = 0, start = 0, visible = false, disposed = false;

    const frame = (now) => {
      raf = 0;
      if (!dots || !field) return;
      if (!start) start = now;
      const p = reduced ? 1 : Math.min((now - start) / 800, 1);
      dots.draw(field, { gate: order, p });
      if (p < 1) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      if (!raf && visible && !disposed) raf = requestAnimationFrame(frame);
    };
    const setup = async () => {
      const r = el.getBoundingClientRect();
      const c = Math.floor(r.width / CELL), ro = Math.floor(r.height / CELL);
      if (!c || !ro || (c === cols && ro === rows)) return;
      cols = c;
      rows = ro;
      dots = createDots(canvas, cols, rows, { dpr });
      order = dissolveOrder(cols, rows, 11, 0.5);
      try {
        const img = await loadImage(src);
        if (disposed) return;
        state.current.img = img;
        field = imageField(img, cols, rows, { vignette });
        kick();
      } catch {}
    };
    const ro = new ResizeObserver(() => setup());
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      kick();
    });
    io.observe(el);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [src, vignette]);

  // resolve on hover: dots → coarse colour pixels → finer → photo
  useEffect(() => {
    const s = state.current;
    const el = wrap.current, pix = pixRef.current, photo = imgRef.current;
    if (!el || !pix || !photo) return;
    clearTimeout(s.timer);

    const paint = (block) => {
      const img = s.img;
      if (!img) return;
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      pix.width = Math.round(r.width * dpr);
      pix.height = Math.round(r.height * dpr);
      const w = Math.max(1, Math.round(r.width / block)), h = Math.max(1, Math.round(r.height / block));
      const tiny = document.createElement("canvas");
      tiny.width = w;
      tiny.height = h;
      const tctx = tiny.getContext("2d");
      const sc = Math.max(w / img.width, h / img.height);
      tctx.drawImage(img, (w - img.width * sc) / 2, (h - img.height * sc) / 2, img.width * sc, img.height * sc);
      const ctx = pix.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tiny, 0, 0, pix.width, pix.height);
    };

    if (!active) {
      s.level = -1;
      pix.style.opacity = "0";
      photo.style.opacity = "0";
      return;
    }
    if (reducedMotion()) {
      photo.style.opacity = "1";
      return;
    }
    let i = 0;
    const step = () => {
      if (i < STEPS.length) {
        paint(STEPS[i++]);
        pix.style.opacity = "1";
        s.timer = setTimeout(step, STEP_MS);
      } else {
        photo.style.opacity = "1";
        pix.style.opacity = "0";
      }
    };
    step();
    return () => clearTimeout(s.timer);
  }, [active]);

  return (
    <div ref={wrap} className={`relative overflow-hidden ${className}`}>
      <canvas ref={dotsRef} className="absolute left-0 top-0 block" aria-hidden="true" />
      <canvas ref={pixRef} className="absolute inset-0 h-full w-full opacity-0 [image-rendering:pixelated]" aria-hidden="true" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover opacity-0"
      />
    </div>
  );
}
