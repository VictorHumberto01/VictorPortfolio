"use client";

import { useEffect } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { os, useOs } from "@/lib/osStore";
import { UI, t } from "@/data/content";
import dynamic from "next/dynamic";

// only fetched the first time someone opens it
const Terminal = dynamic(() => import("./Terminal"), { ssr: false });

export function TerminalOverlay() {
  const open = useOs((s) => s.terminalOpen);

  useEffect(() => {
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
      if ((e.key === "`" || e.key === "~") && !typing) {
        e.preventDefault();
        os.set({ terminalOpen: !os.state.terminalOpen });
      } else if (e.key === "Escape" && os.state.terminalOpen) {
        os.set({ terminalOpen: false });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => os.set({ terminalOpen: false });

  return (
    <AnimatePresence>
      {open && (
        <m.div
          key="term"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/50 px-3 pt-20 backdrop-blur-sm md:pt-28"
          onClick={close}
        >
          <m.div
            initial={{ y: -30, opacity: 0, rotateX: 12 }}
            animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="panel w-full max-w-2xl overflow-hidden shadow-[0_0_80px_-20px_var(--mint)]"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Terminal"
          >
            <div className="flex items-center gap-2 border-b border-white/5 px-4 py-2.5 font-mono text-[11px] text-zinc-500">
              <button onClick={close} className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" aria-label="Close terminal" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
              <span className="ml-2">victor@os: ~ — zsh</span>
              <span className="ml-auto">esc</span>
            </div>
            <Terminal autoFocus onClose={close} className="h-[55vh] max-h-[460px]" />
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );
}

export function Toast() {
  const hyper = useOs((s) => s.hyper);
  const { language } = useLanguage();
  return (
    <AnimatePresence>
      {hyper && (
        <m.div
          key="hyper"
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-[var(--pink)]/50 bg-black/70 px-4 py-2 font-mono text-xs text-[var(--pink)] backdrop-blur-md"
        >
          ⚡ {t(UI.konami, language)} ·{" "}
          <button className="underline underline-offset-2" onClick={() => os.set({ hyper: false })}>
            off
          </button>
        </m.div>
      )}
    </AnimatePresence>
  );
}
