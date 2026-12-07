"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { VERSIONS, UI, t } from "@/data/content";
import { os } from "@/lib/osStore";

const TimeTravel = dynamic(() => import("./TimeTravel"), { ssr: false });

// Dropdown listing every archived version of the site. Picking one plays the
// three.js time-travel sequence and then navigates there.
// `variant="legacy"` restyles the trigger for the old v1–v3 pages.
export default function TimeMachine({ variant = "os", className = "", up = false }) {
  const { language } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [target, setTarget] = useState(null);
  const ref = useRef(null);

  const here = VERSIONS.find((v) => v.path === pathname) ?? VERSIONS[0];

  // resume the background scene if we ever come back without a reload
  useEffect(() => () => os.set({ traveling: false }), []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const travel = (v) => {
    if (v.path === here.path) return;
    setOpen(false);
    router.prefetch(v.path);
    os.set({ traveling: true });
    setTarget(v);
  };

  const trigger =
    variant === "legacy"
      ? "flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-gradient-to-r from-blue-500/20 to-blue-600/20 px-3 py-1.5 text-sm font-medium text-white backdrop-blur-sm transition-colors hover:border-blue-400/40"
      : "flex h-8 items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 font-mono text-xs text-zinc-300 backdrop-blur-md transition hover:border-[var(--mint)] hover:text-[var(--mint)]";

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className={trigger}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5M12 7v5l3 2" />
        </svg>
        <span className="hidden sm:inline">{t(UI.timeMachine, language)}</span>
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className={`absolute z-50 w-72 ${up ? "bottom-full left-0 mb-2" : "right-0 top-full mt-2"} overflow-hidden rounded-xl border border-white/10 bg-[#0a0b0f]/95 p-3 shadow-2xl backdrop-blur-xl`}
          >
            <p className="mb-2 px-1 font-mono text-[10px] uppercase tracking-widest text-zinc-500">{t(UI.clickToTravel, language)}</p>
            <ol className="relative ml-2 border-l border-white/10">
              {VERSIONS.map((v) => {
                const current = v.path === here.path;
                return (
                  <li key={v.version}>
                    <button
                      onClick={() => travel(v)}
                      disabled={current}
                      className={`group relative w-full rounded-r-lg py-2 pl-5 pr-2 text-left transition-colors ${
                        current ? "cursor-default" : "hover:bg-white/[0.04]"
                      }`}
                    >
                      <span
                        className={`absolute -left-[5px] top-3.5 h-2.5 w-2.5 rounded-full transition-transform group-hover:scale-125 ${
                          current ? "bg-[#7CFFB2] shadow-[0_0_10px_#7CFFB2]" : "bg-zinc-500"
                        }`}
                      />
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="font-mono text-sm font-bold text-zinc-100">{v.version}</span>
                        <span className="font-mono text-[10px] text-zinc-500">
                          {current ? <span className="text-[#7CFFB2]">{t(UI.current, language)}</span> : t(v.date, language)}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-xs leading-snug text-zinc-400">{t(v.features, language)}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </m.div>
        )}
      </AnimatePresence>

      {target &&
        createPortal(
          <TimeTravel target={target} fromYear={here.year === 2026 ? 2026.95 : here.year} language={language} onArrive={() => router.push(target.path)} />,
          document.body
        )}
    </div>
  );
}
