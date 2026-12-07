"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { m } from "framer-motion";
import { UI, t } from "@/data/content";

// Full-screen three.js "time travel" sequence: a warp tunnel of light streaks,
// clock faces whose hands spin backwards, and dates rushing past in reverse
// until we reach the target version — then a white flash and navigation.

const DURATION = 3.4; // seconds until the flash
const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
};
const COLORS = ["#7CFFB2", "#5CE1FF", "#C792EA", "#FFC857"].map((c) => new THREE.Color(c));

const yearToLabel = (y, lang) => {
  const year = Math.floor(y);
  const mo = Math.min(11, Math.max(0, Math.floor((y - year) * 12)));
  return `${MONTHS[lang][mo]} ${year}`;
};

function textSprite(text, color) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d");
  g.font = "800 84px ui-monospace, SFMono-Regular, Menlo, monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.shadowColor = color;
  g.shadowBlur = 24;
  g.fillStyle = color;
  g.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
  );
  sprite.scale.set(4, 1, 1);
  return sprite;
}

function clockFace(color) {
  const g = new THREE.Group();
  const R = 2.4;
  const ring = [];
  for (let i = 0; i < 96; i++) {
    const a0 = (i / 96) * Math.PI * 2, a1 = ((i + 1) / 96) * Math.PI * 2;
    ring.push(Math.cos(a0) * R, Math.sin(a0) * R, 0, Math.cos(a1) * R, Math.sin(a1) * R, 0);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const inner = i % 3 === 0 ? R * 0.78 : R * 0.88;
    ring.push(Math.cos(a) * inner, Math.sin(a) * inner, 0, Math.cos(a) * R * 0.97, Math.sin(a) * R * 0.97, 0);
  }
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const face = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(ring, 3)), mat);
  g.add(face);
  const hand = (len) => {
    const l = new THREE.Line(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, len, 0], 3)), mat);
    g.add(l);
    return l;
  };
  g.userData = { hour: hand(R * 0.5), minute: hand(R * 0.8), mat };
  return g;
}

export default function TimeTravel({ target, fromYear = 2026.95, language, onArrive }) {
  const mountRef = useRef(null);
  const [display, setDisplay] = useState(() => yearToLabel(fromYear, language));
  const [flash, setFlash] = useState(false);
  const arrived = useRef(onArrive);

  useEffect(() => {
    arrived.current = onArrive;
  });

  useEffect(() => {
    const mount = mountRef.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      arrived.current();
      return;
    }
    const lowPower = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      arrived.current();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.25 : 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
    const world = new THREE.Group();
    scene.add(world);

    // light streaks
    const N = lowPower ? 700 : 1600;
    const DEPTH = 140;
    const parts = Array.from({ length: N }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 1.2 + Math.random() * 10,
      z: -Math.random() * DEPTH,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
    const pos = new Float32Array(N * 6);
    const col = new Float32Array(N * 6);
    parts.forEach((p, i) => {
      p.c.toArray(col, i * 6); // bright head, black tail → gradient streak
    });
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    streakGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const streaks = new THREE.LineSegments(
      streakGeo,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    streaks.frustumCulled = false;
    world.add(streaks);

    // clocks rewinding
    const clocks = Array.from({ length: 7 }, (_, i) => {
      const c = clockFace(COLORS[i % COLORS.length]);
      c.position.z = -12 - i * 16;
      c.rotation.z = Math.random() * Math.PI;
      world.add(c);
      return c;
    });

    // dates rushing past, newest first
    const steps = 9;
    const dates = Array.from({ length: steps }, (_, i) => {
      const y = fromYear + ((target.year - fromYear) * (i + 1)) / steps;
      const s = textSprite(yearToLabel(y, language), `#${COLORS[i % COLORS.length].getHexString()}`);
      const a = i * 2.1;
      s.position.set(Math.cos(a) * 6, Math.sin(a) * 3.6, -30 - i * 11);
      world.add(s);
      return s;
    });

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", onResize);

    const start = performance.now();
    let last = start;
    let raf = 0;
    let flashed = false;
    let done = false;

    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const el = (now - start) / 1000;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const k = Math.min(el / DURATION, 1);
      const speed = 8 + 190 * k * k * k; // ease-in: crawl → hyperspace
      const len = 0.4 + speed * 0.06;

      world.rotation.z += dt * (0.2 + k * 3.2);
      camera.position.x = Math.sin(el * 7) * 0.05 * k;
      camera.position.y = Math.cos(el * 9) * 0.05 * k;
      camera.fov = 75 + k * 30;
      camera.updateProjectionMatrix();

      for (let i = 0; i < N; i++) {
        const p = parts[i];
        p.z += speed * dt;
        if (p.z > 2) p.z -= DEPTH;
        const x = Math.cos(p.a) * p.r, y = Math.sin(p.a) * p.r;
        pos[i * 6] = x; pos[i * 6 + 1] = y; pos[i * 6 + 2] = p.z;
        pos[i * 6 + 3] = x; pos[i * 6 + 4] = y; pos[i * 6 + 5] = p.z - len;
      }
      streakGeo.attributes.position.needsUpdate = true;

      clocks.forEach((c) => {
        c.position.z += speed * 0.35 * dt;
        if (c.position.z > 3) c.position.z -= 7 * 16;
        c.userData.minute.rotation.z += dt * (4 + k * 40); // counter-clockwise: rewinding
        c.userData.hour.rotation.z += dt * (0.35 + k * 3.5);
        c.userData.mat.opacity = Math.min(1, (c.position.z + 110) / 60) * (1 - k * 0.5);
      });

      dates.forEach((s) => {
        s.position.z += speed * 0.45 * dt;
        s.material.opacity = Math.max(0, Math.min(1, (s.position.z + 40) / 20)); // only near the camera, out at the edges
        if (s.position.z > 4) s.visible = false;
      });

      setDisplay(yearToLabel(fromYear + (target.year - fromYear) * Math.min(1, k * 1.08), language));

      if (!flashed && el >= DURATION) {
        flashed = true;
        setFlash(true);
      }
      if (!done && el >= DURATION + 0.35) {
        done = true;
        arrived.current();
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (o.material) {
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
    // the sequence runs once per mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <m.div
      className="fixed inset-0 z-[200] overflow-hidden bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      role="status"
      aria-live="polite"
    >
      <div ref={mountRef} className="absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <m.p
          initial={{ opacity: 0, letterSpacing: "0.1em" }}
          animate={{ opacity: [0, 1, 1, 0], letterSpacing: "0.45em" }}
          transition={{ duration: DURATION, times: [0, 0.15, 0.8, 1] }}
          className="font-mono text-[11px] uppercase text-zinc-300 md:text-sm"
        >
          {t(UI.timeTravel, language)}
        </m.p>
        <m.p
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.9, 1, 1.05, 1.6] }}
          transition={{ duration: DURATION, times: [0, 0.15, 0.8, 1] }}
          className="mt-4 font-mono text-5xl font-black tabular-nums text-white drop-shadow-[0_0_24px_rgba(124,255,178,0.7)] md:text-8xl"
        >
          {display}
        </m.p>
        <m.p
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 1, 1, 0] }}
          transition={{ duration: DURATION, times: [0, 0.2, 0.8, 1] }}
          className="mt-4 text-sm text-[var(--mint,#7CFFB2)] md:text-base"
        >
          {t(UI.travelingTo, language)} {target.version} · {t(target.date, language)}
        </m.p>
      </div>
      {flash && (
        <m.div
          className="absolute inset-0 bg-white"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeIn" }}
        />
      )}
    </m.div>
  );
}
