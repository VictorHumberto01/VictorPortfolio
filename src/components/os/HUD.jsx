"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { os, useOs } from "@/lib/osStore";
import { SECTIONS, LINKS, t } from "@/data/content";
import { scrollToSection } from "./hooks";
import TimeMachine from "./TimeMachine";


function Clock() {
  const [now, setNow] = useState("--:--:--");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return <span>BRT {now}</span>;
}

// Live readouts updated straight into the DOM — no React re-render per frame.
function Telemetry() {
  const fps = useRef(null);
  const xy = useRef(null);
  const gfx = useRef(null);
  const bar = useRef(null);
  useEffect(() => {
    // the readouts are desktop-only: don't spend a single frame on them elsewhere
    const mq = window.matchMedia("(min-width: 768px)");
    let raf = 0, n = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const s = os.state;
      if (bar.current) bar.current.style.transform = `scaleY(${s.progress})`;
      if (n++ % 6) return; // text at ~10 Hz is plenty
      if (fps.current) fps.current.textContent = String(s.fps || "--").padStart(3, " ");
      if (gfx.current) gfx.current.textContent = s.quality || "--";
      if (xy.current) xy.current.textContent = `${s.mouse.x >= 0 ? "+" : ""}${s.mouse.x.toFixed(3)} ${s.mouse.y >= 0 ? "+" : ""}${(-s.mouse.y).toFixed(3)}`;
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      if (mq.matches) loop();
    };
    sync();
    mq.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      mq.removeEventListener("change", sync);
    };
  }, []);
  return (
    <>
      <div className="pointer-events-none fixed bottom-5 right-6 z-40 hidden flex-col items-end gap-0.5 font-mono text-[10px] uppercase tracking-widest text-zinc-500 md:flex">
        <span>fps <span ref={fps} className="text-[var(--mint)]" /> · gfx <span ref={gfx} className="text-zinc-300" /></span>
        <span>ptr <span ref={xy} className="text-zinc-300" /></span>
        <Clock />
      </div>
      <div className="pointer-events-none fixed left-6 top-1/2 z-40 hidden h-[40vh] w-px -translate-y-1/2 bg-white/10 lg:block">
        <div ref={bar} className="absolute inset-0 origin-top bg-[var(--mint)] shadow-[0_0_12px_var(--mint)]" style={{ transform: "scaleY(0)" }} />
      </div>
    </>
  );
}

export default function HUD() {
  const { language, toggleLanguage } = useLanguage();
  const section = useOs((s) => s.section);
  const hyper = useOs((s) => s.hyper);
  const [menu, setMenu] = useState(false);

  const go = (id) => {
    setMenu(false);
    scrollToSection(id);
  };

  return (
    <>
      {/* corner brackets */}
      <div className="pointer-events-none fixed inset-3 z-40 hidden md:block" aria-hidden="true">
        <span className="hud-corner left-0 top-0 border-l border-t" />
        <span className="hud-corner right-0 top-0 border-r border-t" />
        <span className="hud-corner bottom-0 left-0 border-b border-l" />
        <span className="hud-corner bottom-0 right-0 border-b border-r" />
      </div>

      {/* top bar */}
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 md:px-8 md:py-5">
        <button onClick={() => go("home")} className="group flex items-center gap-3 font-mono text-xs" aria-label="Victor Humberto — home">
          <span className="grid h-8 w-8 place-items-center border border-[var(--mint)]/50 bg-black/40 font-bold text-[var(--mint)] backdrop-blur transition group-hover:bg-[var(--mint)] group-hover:text-black">
            VH
          </span>
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="text-zinc-200">Victor Humberto</span>
            <span className="flex items-center gap-1.5 text-[10px] text-zinc-500">
              <span className={`h-1.5 w-1.5 rounded-full ${hyper ? "bg-[var(--pink)]" : "bg-[var(--mint)]"} animate-pulse`} />
              {hyper ? "HYPERDRIVE" : "Belo Horizonte, BR"}
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-black/40 p-1 font-mono text-xs backdrop-blur-md lg:flex" aria-label="sections">
          {SECTIONS.map((s, i) => (
            <button
              key={s.id}
              onClick={() => go(s.id)}
              className={`relative rounded-full px-3.5 py-1.5 transition-colors ${section === i ? "text-black" : "text-zinc-400 hover:text-zinc-100"}`}
              aria-current={section === i ? "true" : undefined}
            >
              {section === i && (
                <m.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-[var(--mint)]" transition={{ type: "spring", stiffness: 400, damping: 32 }} />
              )}
              <span className="relative">
                <span className={section === i ? "text-black/50" : "text-zinc-600"}>0{i}</span> {t(s.label, language)}
              </span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 font-mono text-xs">
          <TimeMachine />
          <button
            onClick={toggleLanguage}
            className="flex h-8 items-center rounded-full border border-white/10 bg-black/40 px-1 backdrop-blur-md"
            aria-label={language === "en" ? "Mudar para português" : "Switch to English"}
          >
            {["en", "pt"].map((l) => (
              <span key={l} className={`rounded-full px-2.5 py-1 uppercase transition ${language === l ? "bg-zinc-100 text-black" : "text-zinc-500"}`}>
                {l}
              </span>
            ))}
          </button>
          <button
            onClick={() => setMenu((v) => !v)}
            className="grid h-8 w-8 place-items-center rounded-full border border-white/10 bg-black/40 text-zinc-200 backdrop-blur-md lg:hidden"
            aria-label="Menu"
            aria-expanded={menu}
          >
            <span className="relative block h-2.5 w-3.5">
              <span className={`absolute left-0 h-px w-full bg-current transition ${menu ? "top-1/2 rotate-45" : "top-0"}`} />
              <span className={`absolute left-0 h-px w-full bg-current transition ${menu ? "top-1/2 -rotate-45" : "bottom-0"}`} />
            </span>
          </button>
        </div>
      </header>

      <Telemetry />

      <AnimatePresence>
        {menu && (
          <m.div
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.35, ease: [0.7, 0, 0.3, 1] }}
            className="fixed inset-0 z-[45] flex flex-col justify-center gap-2 bg-[#050608]/95 px-8 font-mono backdrop-blur-xl lg:hidden"
          >
            {SECTIONS.map((s, i) => (
              <button key={s.id} onClick={() => go(s.id)} className="group flex items-baseline gap-4 py-2 text-left">
                <span className="text-xs text-zinc-600">0{i}</span>
                <span className={`text-4xl font-black tracking-tight ${section === i ? "text-[var(--mint)]" : "text-zinc-200"}`}>
                  {t(s.label, language)}
                </span>
              </button>
            ))}
            <div className="mt-8 flex gap-4 text-sm text-zinc-400">
              <a href={LINKS.github} target="_blank" rel="noreferrer" className="hover:text-[var(--mint)]">github ↗</a>
              <a href={LINKS.linkedin} target="_blank" rel="noreferrer" className="hover:text-[var(--mint)]">linkedin ↗</a>
              <a href={`mailto:${LINKS.email}`} className="hover:text-[var(--mint)]">email ↗</a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
