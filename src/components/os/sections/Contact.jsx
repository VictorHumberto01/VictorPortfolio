"use client";

import { m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { LINKS, UI, t } from "@/data/content";
import { os } from "@/lib/osStore";
import { SectionHeader } from "../primitives";

export default function Contact() {
  const { language } = useLanguage();

  return (
    <section id="contact" data-section className="relative flex min-h-[100svh] flex-col justify-center py-28 md:py-32">
      <div className="mx-auto w-full max-w-4xl px-6 md:px-12">
        <SectionHeader index="05" eyebrow={language === "pt" ? "contato" : "contact"} title={t(UI.contactTitle, language)}>
          <p className="mt-4 max-w-xl text-zinc-400">{t(UI.contactSub, language)}</p>
        </SectionHeader>

        <m.a
          href={`mailto:${LINKS.email}`}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}
          className="panel group block overflow-hidden p-6 shadow-[0_0_120px_-40px_var(--mint)] md:p-10"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500">email</span>
          <span className="mt-3 flex items-center justify-between gap-4">
            <span className="min-w-0 text-xl font-black tracking-tight text-zinc-50 transition-colors [overflow-wrap:anywhere] group-hover:text-[var(--mint)] sm:text-3xl md:text-4xl">
              {LINKS.email}
            </span>
            <span className="text-3xl text-zinc-500 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[var(--mint)] md:text-5xl">
              ↗
            </span>
          </span>
        </m.a>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {[
            ["github", "VictorHumberto01", LINKS.github],
            ["linkedin", "victor-gonçalves", LINKS.linkedin],
          ].map(([k, v, href], i) => (
            <m.a
              key={k}
              href={href}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 + i * 0.08 }}
              className="panel tilt-hover group flex items-center justify-between gap-3 px-5 py-4"
            >
              <span className="min-w-0">
                <span className="block font-mono text-[10px] uppercase tracking-widest text-zinc-500">{k}</span>
                <span className="block truncate text-zinc-200 group-hover:text-[var(--mint)]">{v}</span>
              </span>
              <span className="text-zinc-500 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--mint)]">↗</span>
            </m.a>
          ))}
        </div>

        <footer className="mt-20 flex flex-col items-start justify-between gap-2 border-t border-white/5 pt-6 font-mono text-[11px] text-zinc-500 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} Victor Humberto · {t(UI.footer, language)}</span>
          <button onClick={() => os.set({ terminalOpen: true })} className="transition hover:text-[var(--mint)]">
            {t(UI.easterEgg, language)}
          </button>
        </footer>
      </div>
    </section>
  );
}
