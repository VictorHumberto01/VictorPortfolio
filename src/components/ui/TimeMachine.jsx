"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/context/LanguageContext";

// Version switcher shown on the archived v1–v3 pages.
const VERSIONS = [
  { v: "v5", path: "/", date: { en: "Dec 2026", pt: "Dez 2026" } },
  { v: "v3", path: "/v3", date: { en: "2025 – 2026", pt: "2025 – 2026" } },
  { v: "v2", path: "/v2", date: { en: "Feb 2025", pt: "Fev 2025" } },
  { v: "v1", path: "/v1", date: { en: "Jan 2025", pt: "Jan 2025" } },
];

export default function TimeMachine({ className = "", up = false }) {
  const { language } = useLanguage();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-full border border-blue-500/30 bg-gradient-to-r from-blue-500/20 to-blue-600/20 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:border-blue-400/40"
      >
        {language === "pt" ? "Máquina do tempo" : "Time machine"}
      </button>
      {open && (
        <ol
          className={`absolute z-50 w-56 ${up ? "bottom-full left-0 mb-2" : "right-0 top-full mt-2"} rounded-xl border border-white/10 bg-[#0a0b0f] p-2 shadow-2xl`}
        >
          {VERSIONS.map((x) => (
            <li key={x.v}>
              <Link
                href={x.path}
                onClick={() => setOpen(false)}
                className={`flex justify-between rounded-lg px-3 py-2 font-mono text-sm hover:bg-white/5 ${
                  x.path === pathname ? "text-blue-300" : "text-zinc-200"
                }`}
              >
                <span>{x.v}</span>
                <span className="text-xs text-zinc-500">{x.date[language] ?? x.date.en}</span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
