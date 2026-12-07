"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { os } from "@/lib/osStore";
import { STACK, JOURNEY, SECTIONS } from "@/data/content";
import { CRT_SHADER } from "./shaders";
import {
  FOG_DENSITY,
  makeDotTexture,
  buildCore,
  buildGlobe,
  buildGraph,
  buildHelix,
  buildTerrain,
  buildTunnel,
  buildStars,
} from "./objects";

// World units between consecutive section anchors along -Y.
const SPACING = 10;
// Which side of the screen each section's object lives on (desktop).
const SIDE = [0.5, -0.5, 0.5, -0.5, 0, 0];

// Quality ladder. dpr < 1 renders below CSS resolution and lets the browser
// upscale — blurry-ish but smooth on weak phones.
const TIERS = [
  { name: "potato", dpr: 0.6, fps: 30, stars: 0.3, post: false },
  { name: "low", dpr: 0.85, fps: 30, stars: 0.55, post: false },
  { name: "mid", dpr: 1.25, fps: 60, stars: 0.8, post: false },
  { name: "high", dpr: 1.6, fps: 60, stars: 1, post: true },
];

export default function World() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = window.innerWidth < 768;
    const mobile = coarse || small;

    // Starting tier from device hints; the loop below then measures real
    // FPS and steps quality down (or once up) until the device keeps up.
    const cores = navigator.hardwareConcurrency || 8;
    const mem = navigator.deviceMemory || 8;
    const saveData = !!navigator.connection?.saveData;
    const maxTier = mobile ? 2 : 3;
    let tier = maxTier;
    if (cores <= 4 || mem <= 4) tier = Math.min(tier, mobile ? 1 : 2);
    if (saveData || mem <= 2) tier = 0;
    // ?gfx=potato|low|mid|high pins a tier (handy for testing on real phones)
    const forcedIdx = TIERS.findIndex((q) => q.name === new URLSearchParams(window.location.search).get("gfx"));
    const forced = forcedIdx >= 0;
    if (forced) tier = forcedIdx;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        powerPreference: mobile ? "default" : "high-performance",
        stencil: false,
      });
    } catch {
      os.set({ webgl: false });
      return;
    }
    renderer.setClearColor(0x050608, 1);
    renderer.domElement.style.opacity = "0";
    renderer.domElement.style.transition = "opacity 1.2s ease";
    mount.appendChild(renderer.domElement);
    let disposed = false;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050608, FOG_DENSITY);
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 120);
    camera.position.set(0, 0, 9);

    const dot = makeDotTexture();
    const ctx = { dot };

    const anchored = [
      buildCore(ctx),
      buildGlobe(ctx),
      buildGraph(ctx, STACK.map((g) => g.items)),
      buildHelix(ctx, JOURNEY.items.length),
      buildTerrain(),
      buildTunnel(),
    ];
    anchored.forEach((o) => scene.add(o.group));
    const STAR_COUNT = 2600;
    const stars = buildStars(ctx, SPACING * SECTIONS.length, STAR_COUNT);
    scene.add(stars.group);
    const all = [...anchored, stars];

    const layout = () => {
      const aspect = window.innerWidth / window.innerHeight;
      const halfW = Math.tan(THREE.MathUtils.degToRad(22.5)) * 9 * aspect;
      const portrait = aspect < 1;
      anchored.forEach((o, k) => {
        const g = o.group;
        const x = portrait ? 0 : SIDE[k] * Math.min(halfW, 7.5) * 1.0;
        g.position.set(x, -k * SPACING, 0);
        g.scale.setScalar(portrait ? 0.72 : 1);
      });
      // terrain sits under the projects grid, tunnel stares back at you
      anchored[4].group.position.set(0, -4 * SPACING - 3.2, -3);
      anchored[5].group.position.set(0, -5 * SPACING, 0);
      // phones: tuck the core into the top-right so it doesn't sit on the name
      if (portrait) {
        anchored[0].group.position.set(halfW * 0.55, 2.3, -1);
        anchored[0].group.scale.setScalar(0.6);
      }
    };
    layout();

    let composer = null;
    let crt = null;
    let bloom = null;
    const makeComposer = () => {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      // UnrealBloomPass already blurs from a half-resolution mip chain
      bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.6, 0.45, 0.12);
      composer.addPass(bloom);
      // OutputPass (sRGB encode) before the CRT pass so grain/scanlines are
      // applied in display space and don't get amplified in the shadows.
      composer.addPass(new OutputPass());
      crt = new ShaderPass(CRT_SHADER);
      composer.addPass(crt);
    };
    const dropComposer = () => {
      composer?.dispose();
      bloom?.dispose();
      composer = crt = bloom = null;
    };

    const applyTier = () => {
      const q = TIERS[tier];
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, q.dpr));
      renderer.setSize(w, h);
      if (q.post && !composer) makeComposer();
      if (!q.post && composer) dropComposer();
      if (composer) {
        composer.setPixelRatio(renderer.getPixelRatio());
        composer.setSize(w, h);
        // bloom is a blur anyway: run its mip chain from quarter resolution
        // (UnrealBloomPass halves whatever it's given)
        const pr = renderer.getPixelRatio();
        bloom.setSize((w * pr) / 2, (h * pr) / 2);
      }
      stars.group.children[0].geometry.setDrawRange(0, Math.floor(STAR_COUNT * q.stars));
      // tier ≤ mid: drop CSS backdrop blur (re-blurring over a live canvas
      // every frame is one of the most expensive things a phone GPU can do)
      document.documentElement.classList.toggle("lowfx", !q.post);
      os.state.quality = q.name;
    };
    applyTier();

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      applyTier();
      layout();
    };
    window.addEventListener("resize", onResize);

    const timer = new THREE.Timer();
    timer.connect(document);
    const shared = { energy: 0, speed: 1, cam: 0, hoverTech: null };
    let t = 4; // start a little into the animation so nothing looks "parked"
    let camFloat = os.state.sectionFloat;
    let lastScroll = window.scrollY;
    let mx = 0, my = 0;
    let raf = 0;
    let acc = 0;
    // adaptive quality bookkeeping
    let frameTimes = [];
    let sampleTime = 0;
    let warmup = 2; // windows to ignore after start / tier change
    let badWindows = 0;
    let goodTime = 0;
    let upgradeAfter = 3; // seconds of headroom needed before trying a higher tier
    const median = (arr) => {
      const a = arr.slice().sort((x, y) => x - y);
      return a[a.length >> 1];
    };
    let lastKey = "";

    const tick = () => {
      raf = requestAnimationFrame(tick);
      timer.update();
      const frameDt = Math.min(timer.getDelta(), 0.1);
      if (document.hidden || os.state.traveling) return;

      // frame cap per tier (also stops 120 Hz screens from doing 2× the work).
      // 4 ms of slack absorbs vsync jitter so a 60 cap on a 120 Hz display
      // renders every 2nd refresh instead of sometimes every 3rd.
      acc += frameDt;
      if (acc + 0.004 < 1 / TIERS[tier].fps) return;
      const dt = Math.min(acc, 0.05);
      const stepTime = acc;
      acc = 0;

      const s = os.state;
      const ease = (rate) => 1 - Math.exp(-dt * rate);

      shared.speed += ((s.hyper ? 4 : 1) - shared.speed) * ease(2);
      if (!reduced) t += dt * shared.speed;

      const sy = window.scrollY;
      const vel = Math.abs(sy - lastScroll) / Math.max(dt, 1e-3);
      lastScroll = sy;
      shared.energy += (Math.min(vel / 3000, 1) - shared.energy) * ease(vel / 3000 > shared.energy ? 8 : 2.5);

      camFloat += (s.sectionFloat - camFloat) * (reduced ? 1 : ease(6));
      mx += (s.mouse.x - mx) * ease(3);
      my += (s.mouse.y - my) * ease(3);

      // reduced motion → the scene is static, so only redraw when the view changes
      if (reduced) {
        const key = `${camFloat.toFixed(4)}|${mx.toFixed(3)}|${my.toFixed(3)}|${s.hoverTech}|${tier}`;
        if (key === lastKey) return;
        lastKey = key;
      }

      const baseY = -camFloat * SPACING;
      camera.position.set(mx * 0.8, baseY - my * 0.5, 9 - shared.energy * 0.8);
      camera.lookAt(0, baseY, 0);
      camera.rotation.z = mx * -0.02;

      shared.cam = camFloat;
      shared.hoverTech = s.hoverTech;
      // skip objects that are far off-screen
      anchored.forEach((o, k) => {
        o.group.visible = Math.abs(camFloat - k) < 1.8;
      });
      for (const o of all) if (o.group.visible) o.update(t, dt, shared);

      if (composer) {
        crt.uniforms.uTime.value = t;
        crt.uniforms.uAberration.value = 0.0015 + shared.energy * 0.025 + (s.hyper ? 0.006 : 0);
        crt.uniforms.uHue.value = s.hyper ? t * 0.6 : 0;
        bloom.strength = 0.6 + shared.energy * 0.45 + (s.hyper ? 0.4 : 0);
        composer.render(dt);
      } else {
        renderer.render(scene, camera);
      }

      // Measure with the *median* frame time over ~1 s windows, so one-off
      // hitches (GC, image decode, a tab switch) don't count. Step down only
      // after 2 bad windows in a row; step back up after sustained headroom,
      // waiting longer each time a tier has proven too heavy.
      frameTimes.push(stepTime);
      sampleTime += stepTime;
      if (sampleTime >= 1) {
        os.state.fps = Math.round(frameTimes.length / sampleTime);
        const typicalFps = 1 / median(frameTimes);
        frameTimes = [];
        sampleTime = 0;
        if (warmup > 0) warmup--;
        else if (!reduced && !forced) {
          const target = TIERS[tier].fps;
          if (typicalFps < target * 0.85) {
            goodTime = 0;
            if (++badWindows >= 2 && tier > 0) {
              tier--;
              badWindows = 0;
              warmup = 2;
              upgradeAfter = Math.min(upgradeAfter * 3, 60);
              applyTier();
            }
          } else {
            badWindows = 0;
            if (tier < maxTier && typicalFps >= target * 0.95 && ++goodTime >= upgradeAfter) {
              tier++;
              goodTime = 0;
              warmup = 2;
              applyTier();
            }
          }
        }
      }
    };
    // Compile every shader and upload every texture before the first frame,
    // so scrolling into a section never stalls on a first-use compile.
    scene.traverse((o) => {
      if (o.material?.map) renderer.initTexture(o.material.map);
    });
    const warm = composer ? Promise.resolve(composer.render(0)) : Promise.resolve();
    warm
      .then(() => renderer.compileAsync(scene, camera))
      .catch(() => {})
      .then(() => {
        if (disposed) return;
        timer.reset?.();
        tick();
        requestAnimationFrame(() => (renderer.domElement.style.opacity = "1"));
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      scene.traverse((obj) => {
        obj.geometry?.dispose();
        const m = obj.material;
        (Array.isArray(m) ? m : m ? [m] : []).forEach((mm) => mm.dispose());
      });
      timer.dispose();
      dot.dispose();
      dropComposer();
      document.documentElement.classList.remove("lowfx");
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="fixed inset-0 z-0" aria-hidden="true" />;
}
