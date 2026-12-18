// The dot engine behind every visual on the page. Everything is drawn on the
// same grid of square dots (CELL CSS px), so the name, the section titles, the
// photos and the icons all read as one material.
//
// Drawing is cheap: one pixel per cell goes into a tiny canvas, which is
// scaled up with nearest-neighbour and masked into dots on the GPU. Canvases
// only redraw when something changes (cursor, scroll-in, hover).

export const CELL = 4;

// ── ordered dithering ────────────────────────────────────────────────────────
export const BAYER = (() => {
  let m = [[0]];
  for (let n = 1; n < 8; n *= 2) {
    const next = [];
    for (let y = 0; y < n * 2; y++) {
      next.push([]);
      for (let x = 0; x < n * 2; x++) {
        const q = (y < n ? 0 : 2) + (x < n ? 0 : 1);
        next[y].push(4 * m[y % n][x % n] + [0, 2, 3, 1][q]);
      }
    }
    m = next;
  }
  return Float32Array.from(m.flat(), (v) => (v + 0.5) / 64);
})();

export function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export const reducedMotion = () =>
  typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

// ── one shared pointer for every canvas ─────────────────────────────────────
export const pointer = { x: -1e4, y: -1e4, active: false };
const pointerSubs = new Set();
let pointerBound = false;
export function onPointer(fn) {
  if (!pointerBound && typeof window !== "undefined") {
    pointerBound = true;
    const emit = () => pointerSubs.forEach((f) => f(pointer));
    window.addEventListener(
      "pointermove",
      (e) => {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
        emit();
      },
      { passive: true }
    );
    const off = () => {
      pointer.active = false;
      emit();
    };
    document.documentElement.addEventListener("pointerleave", off);
    window.addEventListener("blur", off);
    window.addEventListener("scroll", emit, { passive: true }); // canvases move under a still cursor
  }
  pointerSubs.add(fn);
  return () => pointerSubs.delete(fn);
}

// ── fonts ───────────────────────────────────────────────────────────────────
// next/font exposes the generated family through a CSS variable.
export async function displayFont() {
  const fam = getComputedStyle(document.body).getPropertyValue("--font-geist-sans").trim() || "sans-serif";
  try {
    await document.fonts.load(`900 100px ${fam}`);
  } catch {}
  return fam;
}

// ── fields ──────────────────────────────────────────────────────────────────

/**
 * Rasterise text into a coverage mask (0..1 per cell). `lines` are drawn left
 * aligned, as large as fits both the width and the height.
 */
export function textMask(lines, cols, rows, family, { weight = 900, tracking = -0.035, lineGap = 0.92 } = {}) {
  const S = 3; // supersample for smooth edges
  const c = document.createElement("canvas");
  c.width = cols * S;
  c.height = rows * S;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const W = c.width, H = c.height;
  const setFont = (px) => {
    ctx.font = `${weight} ${px}px ${family}`;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${px * tracking}px`;
  };
  // size by cap height, then shrink to fit the widest line
  let px = (H / (lines.length * lineGap)) * 1.32;
  setFont(px);
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  if (widest > W * 0.995) px *= (W * 0.995) / widest;
  setFont(px);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  const m = ctx.measureText("H");
  const cap = m.actualBoundingBoxAscent || px * 0.72;
  const step = cap / lineGap + (lines.length > 1 ? px * 0.08 : 0);
  const total = cap + step * (lines.length - 1);
  const top = (H - total) / 2;
  lines.forEach((l, i) => ctx.fillText(l, 0, top + cap + i * step));

  const data = ctx.getImageData(0, 0, W, H).data;
  const out = new Float32Array(cols * rows);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      let a = 0;
      for (let sy = 0; sy < S; sy++)
        for (let sx = 0; sx < S; sx++) a += data[((y * S + sy) * W + x * S + sx) * 4 + 3];
      out[y * cols + x] = a / (255 * S * S);
    }
  return out;
}

function boxBlur(src, cols, rows, r) {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let y = 0; y < rows; y++) {
    let acc = 0;
    for (let x = -r; x <= r; x++) acc += src[y * cols + Math.min(Math.max(x, 0), cols - 1)];
    for (let x = 0; x < cols; x++) {
      tmp[y * cols + x] = acc / n;
      acc += src[y * cols + Math.min(x + r + 1, cols - 1)] - src[y * cols + Math.max(x - r, 0)];
    }
  }
  for (let x = 0; x < cols; x++) {
    let acc = 0;
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(Math.max(y, 0), rows - 1) * cols + x];
    for (let y = 0; y < rows; y++) {
      out[y * cols + x] = acc / n;
      acc += tmp[Math.min(y + r + 1, rows - 1) * cols + x] - tmp[Math.max(y - r, 0) * cols + x];
    }
  }
  return out;
}

/** Turn a mask into a bevelled slab: per-cell normals from a blurred height. */
export function emboss(mask, cols, rows, radius = 2, depth = 5) {
  let h = boxBlur(mask, cols, rows, radius);
  h = boxBlur(h, cols, rows, radius);
  const nx = new Float32Array(mask.length), ny = new Float32Array(mask.length), nz = new Float32Array(mask.length);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const k = y * cols + x;
      const gx = h[y * cols + Math.min(x + 1, cols - 1)] - h[y * cols + Math.max(x - 1, 0)];
      const gy = h[Math.min(y + 1, rows - 1) * cols + x] - h[Math.max(y - 1, 0) * cols + x];
      const ax = -gx * depth, ay = -gy * depth;
      const l = Math.hypot(ax, ay, 1);
      nx[k] = ax / l;
      ny[k] = ay / l;
      nz[k] = 1 / l;
    }
  return { mask, nx, ny, nz, cols, rows };
}

/**
 * Light an embossed field. A soft key light from the top left, blended (by
 * `w`, 0..1) with a point light at (px, py) in cell coords that rakes across
 * the surface. Easing `w` is what lets the cursor's light fade in and out.
 * Writes 0..1 into `out`.
 */
export function light(E, out, px, py, w = 1) {
  const { mask, nx, ny, nz, cols, rows } = E;
  const point = px != null && w > 0.001;
  const lz = Math.max(cols, rows) * 0.12;
  const fall = Math.max(cols, rows) * 0.3;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++) {
      const k = y * cols + x;
      const m = mask[k];
      if (m < 0.02) {
        out[k] = 0;
        continue;
      }
      let v = 0.2 + 0.75 * Math.max(0, -nx[k] * 0.55 - ny[k] * 0.6 + nz[k] * 0.58);
      if (point) {
        const dx = px - x, dy = py - y;
        const d = Math.hypot(dx, dy, lz);
        const diff = Math.max(0, (nx[k] * dx + ny[k] * dy + nz[k] * lz) / d);
        const f = 1 / (1 + (Math.hypot(dx, dy) / fall) ** 2);
        v += (0.16 + 0.95 * diff * (0.35 + 0.65 * f) - v) * w;
      }
      out[k] = m * v;
    }
  return out;
}

/**
 * Eased cursor light shared by the text canvases: follows the pointer while
 * it's near, then fades back to the resting key light instead of snapping.
 */
export function createCursorLight() {
  const s = { x: 0, y: 0, w: 0, r: 0 };
  return {
    s,
    /** target: {x, y} in cells or null; inside: pointer over the canvas. Returns true while animating. */
    step(target, inside, dt, maxR) {
      const kPos = 1 - Math.exp(-dt * 14);
      const kW = 1 - Math.exp(-dt * (target ? 8 : 3.5));
      const kR = 1 - Math.exp(-dt * (inside ? 12 : 5));
      if (target) {
        if (s.w < 0.05) {
          s.x = target.x;
          s.y = target.y;
        } else {
          s.x += (target.x - s.x) * kPos;
          s.y += (target.y - s.y) * kPos;
        }
      }
      const tw = target ? 1 : 0, tr = inside ? maxR : 0;
      s.w += (tw - s.w) * kW;
      s.r += (tr - s.r) * kR;
      if (Math.abs(tw - s.w) < 0.004) s.w = tw;
      if (Math.abs(tr - s.r) < 0.05) s.r = tr;
      const moving = target && (Math.abs(target.x - s.x) > 0.05 || Math.abs(target.y - s.y) > 0.05);
      return moving || s.w !== tw || s.r !== tr;
    },
  };
}

/** Sample an image into a luminance field (cover fit, auto levels). */
export function imageField(img, cols, rows, { vignette = 0 } = {}) {
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  const s = Math.max(cols / img.width, rows / img.height);
  const w = img.width * s, h = img.height * s;
  ctx.drawImage(img, (cols - w) / 2, (rows - h) / 2, w, h);
  const px = ctx.getImageData(0, 0, cols, rows).data;
  const out = new Float32Array(cols * rows);
  for (let k = 0; k < out.length; k++)
    out[k] = (0.2126 * px[k * 4] + 0.7152 * px[k * 4 + 1] + 0.0722 * px[k * 4 + 2]) / 255;
  // mostly-white screenshots would turn into a solid slab of dots: flip them,
  // so paper becomes the dark page and the content becomes the dots
  let mean = 0;
  for (let k = 0; k < out.length; k++) mean += out[k];
  if (!vignette && mean / out.length > 0.55) for (let k = 0; k < out.length; k++) out[k] = 1 - out[k];
  const sorted = Float32Array.from(out).sort();
  const lo = sorted[Math.floor(sorted.length * 0.02)], hi = sorted[Math.floor(sorted.length * 0.98)];
  const span = Math.max(hi - lo, 0.05);
  for (let k = 0; k < out.length; k++) {
    let v = Math.min(Math.max((out[k] - lo) / span, 0), 1);
    if (vignette) {
      const x = (k % cols) / cols - 0.5, y = ((k / cols) | 0) / rows - 0.45;
      v *= Math.max(0, 1 - Math.pow(Math.hypot(x * 1.1, y) / vignette, 3));
    }
    out[k] = v * 0.95;
  }
  return out;
}

const imageCache = new Map();
export function loadImage(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      })
    );
  }
  return imageCache.get(src);
}

/** Order in which cells appear during a dissolve: random, with a left-to-right sweep. */
export function dissolveOrder(cols, rows, seed = 3, sweep = 0.3) {
  const o = new Float32Array(cols * rows);
  for (let k = 0; k < o.length; k++) {
    const x = k % cols, y = (k / cols) | 0;
    o[k] = (1 - sweep) * hash3(x, y, seed) + sweep * (x / cols);
  }
  return o;
}

// ── drawing ─────────────────────────────────────────────────────────────────
const hex = (s) => {
  const m = /#?([0-9a-f]{6})/i.exec(s || "");
  const n = m ? parseInt(m[1], 16) : 0xffffff;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const pack = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;

/**
 * A dot canvas. `draw(field, { accent, gate, p })` dithers a 0..1 field into
 * three grey tones; cells within `accent` ({x, y, r} in cells) turn
 * accent-coloured; cells whose `gate` value is above `p` stay hidden (used
 * for dissolves). `buf` + `flush()` give raw access for particles.
 */
export function createDots(canvas, cols, rows, { cell = CELL, dpr = 1, dot = 0.66 } = {}) {
  const c = Math.max(2, Math.round(cell * dpr));
  const d = Math.max(1, Math.round(c * dot));
  canvas.width = cols * c;
  canvas.height = rows * c;
  canvas.style.width = `${(cols * c) / dpr}px`;
  canvas.style.height = `${(rows * c) / dpr}px`;
  const ctx = canvas.getContext("2d");

  const small = document.createElement("canvas");
  small.width = cols;
  small.height = rows;
  const sctx = small.getContext("2d");
  const img = sctx.createImageData(cols, rows);
  const buf = new Uint32Array(img.data.buffer);

  const tile = document.createElement("canvas");
  tile.width = tile.height = c;
  const tctx = tile.getContext("2d");
  tctx.fillStyle = "#fff";
  tctx.fillRect(0, 0, d, d);
  const mask = ctx.createPattern(tile, "repeat");

  const css = getComputedStyle(canvas);
  const tones = [
    pack(hex(css.getPropertyValue("--dot-0") || "#4e4e4b")),
    pack(hex(css.getPropertyValue("--dot-1") || "#8f8f8a")),
    pack(hex(css.getPropertyValue("--dot-2") || "#e6e6e0")),
  ];
  const accentRGB = hex(css.getPropertyValue("--accent") || "#ff4d1a");
  const accent = pack(accentRGB);
  const accentDim = pack(accentRGB.map((v) => Math.round(v * 0.55)));

  const jitter = new Float32Array(cols * rows);
  for (let k = 0; k < jitter.length; k++) jitter[k] = (hash3(k % cols, (k / cols) | 0, 7) - 0.5) * 0.2;

  const tone = (v) => tones[v > 0.7 ? 2 : v > 0.36 ? 1 : 0];

  function flush() {
    sctx.putImageData(img, 0, 0);
    ctx.globalCompositeOperation = "copy";
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = "source-over";
  }

  function draw(field, { accent: acc, gate, p = 1 } = {}) {
    const r2 = acc ? acc.r * acc.r : 0;
    for (let y = 0; y < rows; y++) {
      const by = (y & 7) << 3;
      for (let x = 0; x < cols; x++) {
        const k = y * cols + x;
        const v = field[k];
        if (v < 0.02 || (gate && gate[k] > p) || v <= BAYER[(x & 7) + by] + jitter[k]) {
          buf[k] = 0;
          continue;
        }
        if (acc) {
          const dx = x - acc.x, dy = y - acc.y, d2 = dx * dx + dy * dy;
          if (d2 < r2) {
            buf[k] = d2 < r2 * 0.45 ? accent : accentDim;
            continue;
          }
        }
        buf[k] = tone(v);
      }
    }
    flush();
  }

  return { draw, flush, buf, tone, accent, accentDim, cols, rows, ctx };
}

/**
 * Rasterise an icon (SVG url or inline SVG markup) to a tiny sprite.
 * Returns { mono, color } data URLs; show them with image-rendering: pixelated.
 */
const spriteCache = new Map();
export function pixelSprite(key, svg, size = 16, accent = "#ff4d1a") {
  if (spriteCache.has(key)) return spriteCache.get(key);
  const p = (async () => {
    const src = svg.startsWith("<") ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : svg;
    const img = await loadImage(src);
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const iw = img.naturalWidth || img.width || size, ih = img.naturalHeight || img.height || size;
    const s = Math.min((size - 2) / iw, (size - 2) / ih);
    ctx.drawImage(img, (size - iw * s) / 2, (size - ih * s) / 2, iw * s, ih * s);
    const src4 = ctx.getImageData(0, 0, size, size).data;
    const a = new Float32Array(size * size);
    for (let k = 0; k < a.length; k++) a[k] = src4[k * 4 + 3] / 255;
    const make = (rgb, dithered) => {
      const out = ctx.createImageData(size, size);
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const k = y * size + x;
          const th = dithered ? 0.25 + BAYER[(x & 7) + ((y & 7) << 3)] * 0.6 : 0.3;
          if (a[k] > th) out.data.set([...rgb, 255], k * 4);
        }
      ctx.clearRect(0, 0, size, size);
      ctx.putImageData(out, 0, 0);
      return c.toDataURL();
    };
    return { mono: make([140, 140, 134], true), color: make(hex(accent), false) };
  })();
  spriteCache.set(key, p);
  return p;
}
