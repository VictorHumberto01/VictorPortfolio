// Scene object builders. Each returns { group, update(t, dt, shared) }.
// `t` is scene time (frozen when the user prefers reduced motion), so every
// animation below is driven by `t` rather than accumulated `dt`.
import * as THREE from "three";
import {
  CORE_VERT,
  CORE_FRAG,
  TERRAIN_VERT,
  TERRAIN_FRAG,
  TUNNEL_VERT,
  TUNNEL_FRAG,
} from "./shaders";

export const FOG_DENSITY = 0.045;

export const COLORS = {
  mint: new THREE.Color("#7CFFB2"),
  cyan: new THREE.Color("#5CE1FF"),
  violet: new THREE.Color("#C792EA"),
  amber: new THREE.Color("#FFC857"),
  pink: new THREE.Color("#FF5C8A"),
};

const ADD = THREE.AdditiveBlending;

export function makeDotTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.85)");
  grd.addColorStop(0.55, "rgba(255,255,255,0.2)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function rng(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let r = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function fibonacciSphere(n, r) {
  const out = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    out[i * 3] = Math.cos(th) * rad * r;
    out[i * 3 + 1] = y * r;
    out[i * 3 + 2] = Math.sin(th) * rad * r;
  }
  return out;
}

function pointsMat(color, size, opacity, map, vertexColors = false) {
  return new THREE.PointsMaterial({
    color: vertexColors ? 0xffffff : color,
    vertexColors,
    size,
    map,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: ADD,
    sizeAttenuation: true,
  });
}

function lineMat(color, opacity, vertexColors = false) {
  return new THREE.LineBasicMaterial({
    color: vertexColors ? 0xffffff : color,
    vertexColors,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: ADD,
  });
}

function geoFrom(positions, colors) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  if (colors) g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

/* ───────────────────────── 0 · HERO: the reactor core ───────────────────────── */
export function buildCore({ dot }) {
  const group = new THREE.Group();

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uAmp: { value: 0.4 },
      uA: { value: COLORS.mint },
      uB: { value: COLORS.cyan },
    },
    vertexShader: CORE_VERT,
    fragmentShader: CORE_FRAG,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: ADD,
  });
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 7), mat);
  group.add(shell);

  const inner = new THREE.Points(
    geoFrom(fibonacciSphere(600, 0.75)),
    pointsMat(COLORS.mint, 0.05, 0.9, dot)
  );
  group.add(inner);

  const ringPivot = new THREE.Group();
  ringPivot.rotation.set(Math.PI / 2.4, 0.3, 0);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.45, 0.006, 4, 220),
    new THREE.MeshBasicMaterial({ color: COLORS.mint, transparent: true, opacity: 0.55, blending: ADD, depthWrite: false })
  );
  ringPivot.add(ring);

  const sats = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      new THREE.MeshBasicMaterial({ color: i === 1 ? COLORS.pink : COLORS.cyan, wireframe: true, transparent: true, opacity: 0.9, blending: ADD })
    );
    ringPivot.add(s);
    sats.push(s);
  }
  group.add(ringPivot);

  const dotted = new Float32Array(160 * 3);
  for (let i = 0; i < 160; i++) {
    const a = (i / 160) * Math.PI * 2;
    dotted[i * 3] = Math.cos(a) * 2.95;
    dotted[i * 3 + 2] = Math.sin(a) * 2.95;
  }
  const ring2 = new THREE.Points(geoFrom(dotted), pointsMat(COLORS.cyan, 0.045, 0.7, dot));
  ring2.rotation.set(Math.PI / 1.75, -0.5, 0.2);
  group.add(ring2);

  return {
    group,
    update(t, dt, s) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uAmp.value = 0.32 + s.energy * 0.55;
      shell.rotation.y = t * 0.12;
      shell.rotation.x = Math.sin(t * 0.2) * 0.2;
      inner.rotation.y = -t * 0.3;
      ringPivot.rotation.z = t * 0.08;
      sats.forEach((m, i) => {
        const a = t * (0.6 + i * 0.17) + (i * Math.PI * 2) / 3;
        m.position.set(Math.cos(a) * 2.45, Math.sin(a) * 2.45, 0);
        m.rotation.set(t * 2, t * 1.4, 0);
      });
      ring2.rotation.y = -0.5 + t * 0.05;
    },
  };
}

/* ───────────────────────── 1 · ABOUT: globe pinned on Belo Horizonte ───────────────────────── */
function latLon(lat, lon, r) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const th = ((lon + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

export function buildGlobe({ dot }) {
  const R = 1.85;
  const group = new THREE.Group();
  const tilt = new THREE.Group();
  const spin = new THREE.Group();
  tilt.rotation.x = -0.25;
  group.add(tilt);
  tilt.add(spin);

  spin.add(new THREE.Points(geoFrom(fibonacciSphere(1500, R)), pointsMat(COLORS.cyan, 0.03, 0.55, dot)));

  // graticule
  const seg = [];
  const pushCircle = (fn) => {
    const N = 72;
    for (let i = 0; i < N; i++) {
      const a = fn(i / N), b = fn((i + 1) / N);
      seg.push(a.x, a.y, a.z, b.x, b.y, b.z);
    }
  };
  for (let lat = -60; lat <= 60; lat += 30) pushCircle((k) => latLon(lat, k * 360 - 180, R * 0.995));
  for (let lon = -180; lon < 180; lon += 30) pushCircle((k) => latLon(k * 180 - 90, lon, R * 0.995));
  spin.add(new THREE.LineSegments(geoFrom(new Float32Array(seg)), lineMat(COLORS.cyan, 0.12)));

  // Belo Horizonte marker
  const bh = latLon(-19.92, -43.94, R);
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.045, 12, 12),
    new THREE.MeshBasicMaterial({ color: COLORS.mint })
  );
  marker.position.copy(bh);
  spin.add(marker);
  const pulse = new THREE.Mesh(
    new THREE.RingGeometry(0.06, 0.08, 40),
    new THREE.MeshBasicMaterial({ color: COLORS.mint, transparent: true, side: THREE.DoubleSide, blending: ADD, depthWrite: false })
  );
  pulse.position.copy(bh.clone().multiplyScalar(1.002));
  pulse.lookAt(bh.clone().multiplyScalar(2));
  spin.add(pulse);
  const beam = new THREE.Line(
    geoFrom(new Float32Array([...bh.toArray(), ...bh.clone().multiplyScalar(1.45).toArray()])),
    lineMat(COLORS.mint, 0.9)
  );
  spin.add(beam);

  // network arcs out of BH
  const targets = [
    [38.72, -9.14], // Lisbon
    [37.77, -122.42], // San Francisco
    [40.71, -74.0], // New York
    [51.5, -0.12], // London
    [-33.45, -70.66], // Santiago
  ];
  const arcs = targets.map(([la, lo], i) => {
    const end = latLon(la, lo, R);
    const mid = bh.clone().add(end).normalize().multiplyScalar(R * (1.15 + bh.distanceTo(end) * 0.18));
    const curve = new THREE.QuadraticBezierCurve3(bh, mid, end);
    const pts = new Float32Array(curve.getPoints(80).flatMap((p) => p.toArray()));
    const ghost = new THREE.Line(geoFrom(pts), lineMat(COLORS.violet, 0.12));
    const live = new THREE.Line(geoFrom(pts.slice()), lineMat(i % 2 ? COLORS.pink : COLORS.mint, 0.95));
    spin.add(ghost, live);
    return { live, offset: i * 0.37 };
  });

  return {
    group,
    update(t) {
      spin.rotation.y = -0.8 + Math.sin(t * 0.18) * 0.55;
      const k = (t * 0.9) % 1.6;
      pulse.scale.setScalar(1 + k * 3);
      pulse.material.opacity = Math.max(0, 1 - k / 1.6);
      arcs.forEach(({ live, offset }) => {
        const p = ((t * 0.35 + offset) % 1.4) / 1.4; // 0..1
        const head = Math.floor(Math.min(1, p * 1.6) * 81);
        const tail = Math.floor(Math.max(0, p * 1.6 - 0.45) * 81);
        live.geometry.setDrawRange(tail, Math.max(0, head - tail));
      });
    },
  };
}

/* ───────────────────────── 2 · STACK: dependency graph ───────────────────────── */
function labelSprite(text, color) {
  const c = document.createElement("canvas");
  const g = c.getContext("2d");
  const font = "600 40px ui-monospace, SFMono-Regular, Menlo, monospace";
  g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 24;
  c.width = w;
  c.height = 56;
  g.font = font;
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, 12, 29);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  s.center.set(0, 0.5); // anchor on the left so text starts next to the node
  s.userData.base = new THREE.Vector2((w / 56) * 0.19, 0.19);
  s.scale.set(s.userData.base.x, s.userData.base.y, 1);
  return s;
}

// groups: array of arrays of tech names (one array per category).
// `shared.hoverTech` (set when a tile in the Stack list is hovered)
// highlights the matching node + label.
export function buildGraph({ dot }, groups) {
  const groupsSizes = groups.map((g) => g.length);
  const names = groups.flat();
  const group = new THREE.Group();
  // keep in sync with GROUP_COLOR in sections/Stack.jsx
  const palette = [COLORS.pink, COLORS.mint, COLORS.cyan, COLORS.amber, COLORS.violet];
  const rand = rng(42);
  const n = groupsSizes.reduce((a, b) => a + b, 0);
  const base = fibonacciSphere(n, 2.1);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const nodes = [];
  let idx = 0;
  groupsSizes.forEach((size, gi) => {
    for (let k = 0; k < size; k++, idx++) {
      const j = 0.75 + rand() * 0.45;
      const v = new THREE.Vector3(base[idx * 3], base[idx * 3 + 1], base[idx * 3 + 2]).multiplyScalar(j);
      nodes.push(v);
      v.toArray(pos, idx * 3);
      palette[gi % palette.length].toArray(col, idx * 3);
    }
  });
  group.add(new THREE.Points(geoFrom(pos, col), pointsMat(null, 0.22, 1, dot, true)));

  // name every node so the graph reads on its own
  const labels = nodes.map((v, i) => {
    const c = new THREE.Color().fromArray(col, i * 3);
    const s = labelSprite(names[i], `#${c.getHexString()}`);
    s.position.copy(v).multiplyScalar(1.0).add(new THREE.Vector3(0.13, 0, 0));
    group.add(s);
    return s;
  });
  const halo = new THREE.Points(geoFrom(new Float32Array(3)), pointsMat(COLORS.mint, 0.9, 0, dot));
  group.add(halo);
  const world = new THREE.Vector3();
  const center = new THREE.Vector3();

  // connect each node to its 3 nearest neighbours
  const edges = [];
  const seen = new Set();
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => [j, a.distanceToSquared(b)])
      .filter(([j]) => j !== i)
      .sort((x, y) => x[1] - y[1])
      .slice(0, 3)
      .forEach(([j]) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      });
  });
  const ep = new Float32Array(edges.length * 6);
  const ec = new Float32Array(edges.length * 6);
  edges.forEach(([i, j], e) => {
    nodes[i].toArray(ep, e * 6);
    nodes[j].toArray(ep, e * 6 + 3);
    ec.set(col.subarray(i * 3, i * 3 + 3), e * 6);
    ec.set(col.subarray(j * 3, j * 3 + 3), e * 6 + 3);
  });
  group.add(new THREE.LineSegments(geoFrom(ep, ec), lineMat(null, 0.28, true)));

  // packets travelling along edges
  const pp = new Float32Array(edges.length * 3);
  const packetGeo = geoFrom(pp);
  group.add(new THREE.Points(packetGeo, pointsMat(COLORS.mint, 0.09, 1, dot)));
  const phases = edges.map(() => rand());
  const tmp = new THREE.Vector3();

  const cage = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(3.0, 1)),
    lineMat(COLORS.cyan, 0.07)
  );
  group.add(cage);

  return {
    group,
    update(t, dt, s) {
      group.rotation.y = t * 0.14;
      group.rotation.x = Math.sin(t * 0.25) * 0.15;
      cage.rotation.y = -t * 0.1;

      // labels: brighter in front, dimmer behind; hovered one pops
      group.getWorldPosition(center);
      const hovered = s?.hoverTech ? names.indexOf(s.hoverTech) : -1;
      labels.forEach((l, i) => {
        l.getWorldPosition(world);
        const front = Math.min(1, Math.max(0, (world.z - center.z + 2.4) / 4.8));
        const on = i === hovered;
        const k = on ? 1.7 : 1;
        l.scale.set(l.userData.base.x * k, l.userData.base.y * k, 1);
        l.material.opacity = on ? 1 : hovered >= 0 ? 0.08 + front * 0.2 : 0.1 + front * 0.75;
      });
      if (hovered >= 0) {
        halo.position.copy(nodes[hovered]);
        halo.material.color.fromArray(col, hovered * 3);
        halo.material.opacity = 0.6 + Math.sin(t * 6) * 0.25;
      } else halo.material.opacity = 0;

      edges.forEach(([i, j], e) => {
        const k = (t * 0.45 + phases[e]) % 1;
        tmp.lerpVectors(nodes[i], nodes[j], k).toArray(pp, e * 3);
      });
      packetGeo.attributes.position.needsUpdate = true;
    },
  };
}

/* ───────────────────────── 3 · JOURNEY: commit helix ───────────────────────── */
export function buildHelix({ dot }, commits) {
  const group = new THREE.Group();
  const N = 260, H = 13, R = 1.35, TURNS = 3.5;
  const a = new Float32Array(N * 3);
  const b = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const k = i / (N - 1);
    const y = (0.5 - k) * H;
    const ang = k * Math.PI * 2 * TURNS;
    a.set([Math.cos(ang) * R, y, Math.sin(ang) * R], i * 3);
    b.set([Math.cos(ang + Math.PI) * R, y, Math.sin(ang + Math.PI) * R], i * 3);
  }
  group.add(new THREE.Line(geoFrom(a), lineMat(COLORS.mint, 0.6)));
  group.add(new THREE.Line(geoFrom(b), lineMat(COLORS.violet, 0.6)));
  group.add(new THREE.Points(geoFrom(a), pointsMat(COLORS.mint, 0.05, 0.8, dot)));
  group.add(new THREE.Points(geoFrom(b), pointsMat(COLORS.violet, 0.05, 0.8, dot)));

  const rungs = [];
  for (let i = 0; i < N; i += 8) rungs.push(...a.subarray(i * 3, i * 3 + 3), ...b.subarray(i * 3, i * 3 + 3));
  group.add(new THREE.LineSegments(geoFrom(new Float32Array(rungs)), lineMat(COLORS.cyan, 0.18)));

  const markers = [];
  for (let c = 0; c < commits; c++) {
    const i = Math.round(((c + 0.5) / commits) * (N - 1));
    const m = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({
        color: c === 0 ? COLORS.mint : c === commits - 1 ? COLORS.amber : COLORS.cyan,
        wireframe: true,
        transparent: true,
        blending: ADD,
      })
    );
    m.position.set(0, a[i * 3 + 1], 0);
    group.add(m);
    markers.push(m);
  }

  return {
    group,
    update(t) {
      group.rotation.y = t * 0.3;
      markers.forEach((m, i) => {
        m.rotation.set(t * 1.2 + i, t * 0.8, 0);
        m.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.15);
      });
    },
  };
}

/* ───────────────────────── 4 · PROJECTS: deployment terrain ───────────────────────── */
export function buildTerrain() {
  const geo = new THREE.PlaneGeometry(60, 40, 90, 56);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uFog: { value: FOG_DENSITY },
      uA: { value: COLORS.mint },
      uB: { value: COLORS.violet },
    },
    vertexShader: TERRAIN_VERT,
    fragmentShader: TERRAIN_FRAG,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: ADD,
  });
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.add(mesh);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  return {
    group,
    update(t, dt, s) {
      mat.uniforms.uTime.value = t;
      // only while the projects section is on screen
      mat.uniforms.uOpacity.value = clamp01((s.cam - 2.9) / 0.6) * clamp01((4.75 - s.cam) / 0.45);
    },
  };
}

/* ───────────────────────── 5 · CONTACT: wormhole ───────────────────────── */
export function buildTunnel() {
  const RINGS = 48, SEG = 6, SPACING = 1.4;
  const pos = [];
  const ring = [];
  for (let r = 0; r < RINGS; r++) {
    // hexagonal rings, because circles are for mortals
    for (let s = 0; s < SEG; s++) {
      const a0 = (s / SEG) * Math.PI * 2, a1 = ((s + 1) / SEG) * Math.PI * 2;
      pos.push(Math.cos(a0) * 3.4, Math.sin(a0) * 3.4, 0, Math.cos(a1) * 3.4, Math.sin(a1) * 3.4, 0);
      ring.push(r, r);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("aRing", new THREE.Float32BufferAttribute(ring, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uFog: { value: FOG_DENSITY },
      uSpacing: { value: SPACING },
      uLength: { value: RINGS * SPACING },
      uFront: { value: 5 },
      uA: { value: COLORS.mint },
      uB: { value: COLORS.cyan },
      uC: { value: COLORS.violet },
    },
    vertexShader: TUNNEL_VERT,
    fragmentShader: TUNNEL_FRAG,
    transparent: true,
    depthWrite: false,
    blending: ADD,
  });
  const lines = new THREE.LineSegments(geo, mat);
  lines.frustumCulled = false;
  const group = new THREE.Group();
  group.add(lines);
  return {
    group,
    update(t, dt, s) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uOpacity.value = Math.min(1, Math.max(0, (s.cam - 4.2) / 0.6));
    },
  };
}

/* ───────────────────────── starfield spanning the whole page ───────────────────────── */
export function buildStars({ dot }, depthRange, count) {
  const rand = rng(7);
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const tints = [new THREE.Color("#ffffff"), COLORS.cyan, COLORS.mint, COLORS.violet];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand() - 0.5) * 40;
    pos[i * 3 + 1] = 8 - rand() * (depthRange + 16);
    pos[i * 3 + 2] = -rand() * 22 + 3;
    tints[rand() < 0.7 ? 0 : 1 + Math.floor(rand() * 3)].toArray(col, i * 3);
  }
  const pts = new THREE.Points(geoFrom(pos, col), pointsMat(null, 0.06, 0.85, dot, true));
  const group = new THREE.Group();
  group.add(pts);
  return {
    group,
    update(t) {
      pts.rotation.y = Math.sin(t * 0.03) * 0.04;
    },
  };
}
