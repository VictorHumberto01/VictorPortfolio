"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { os } from "@/lib/osStore";
import { useScrollTracker, useMouse, useKonami, useSoundFx } from "@/components/os/hooks";
import HUD from "@/components/os/HUD";
import { TerminalOverlay, Toast } from "@/components/os/Overlays";
import Hero from "@/components/os/sections/Hero";
import About from "@/components/os/sections/About";
import Stack from "@/components/os/sections/Stack";
import Journey from "@/components/os/sections/Journey";
import Projects from "@/components/os/sections/Projects";
import Contact from "@/components/os/sections/Contact";

// three.js touches window/document at import time → browser only.
const World = dynamic(() => import("@/components/os/scene/World"), { ssr: false });

export default function Home() {
  // Let hydration and the hero text win first; the 3D world (and its three.js
  // chunk) loads when the browser goes idle, then fades in.
  const [world, setWorld] = useState(false);
  useEffect(() => {
    const go = () => setWorld(true);
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(go, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(go, 300);
    return () => clearTimeout(id);
  }, []);

  useScrollTracker();
  useMouse();
  useSoundFx();
  useKonami(() => {
    os.set({ hyper: !os.state.hyper });
  });

  return (
    <div className="os-root relative min-h-screen bg-[#050608] text-zinc-100">
      {world && <World />}
      {/* readability veil: darkens the scene behind text on small screens */}
      <div className="pointer-events-none fixed inset-0 z-[1] bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(5,6,8,0.65)_100%)] md:bg-none" aria-hidden />

      <HUD />
      <TerminalOverlay />
      <Toast />

      <main className="relative z-10">
        <Hero />
        <About />
        <Stack />
        <Journey />
        <Projects />
        <Contact />
      </main>
    </div>
  );
}
