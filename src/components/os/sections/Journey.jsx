"use client";

import { m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { JOURNEY, t } from "@/data/content";
import { SectionHeader, Parallax } from "../primitives";

export default function Journey() {
  const { language } = useLanguage();
  const items = JOURNEY.items;

  return (
    <section id="journey" data-section className="relative py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:px-12 lg:grid-cols-12">
        <div className="relative hidden lg:col-span-5 lg:block">
          <Parallax speed={-0.25} className="sticky top-1/3 font-mono text-[10px] leading-relaxed text-zinc-500">
            <div className="flex items-center gap-2 text-zinc-300">
              fig.03 — career helix <span className="h-px w-10 bg-zinc-500" />
            </div>
            <div>{items.length} {language === "pt" ? "marcos" : "milestones"} · 2 strands · 3.5 turns</div>
            <div className="text-[var(--amber)]">◆ 2021 → {items[0].year}</div>
          </Parallax>
        </div>

        <div className="lg:col-span-7">
          <SectionHeader index="03" eyebrow={language === "pt" ? "jornada" : "journey"} title={t(JOURNEY.title, language)} />

          <ol className="relative">
            <span className="absolute bottom-4 left-[7px] top-2 w-px bg-gradient-to-b from-[var(--mint)] via-white/15 to-[var(--amber)]" aria-hidden />
            {items.map((item, i) => {
              const key = `${item.year}-${i}`;
              const head = item.now;
              const init = item.first;
              return (
                <m.li
                  key={key}
                  initial={{ opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
                  className="group relative pb-10 pl-9 last:pb-0"
                >
                  <span
                    className={`absolute left-0 top-1.5 grid h-[15px] w-[15px] place-items-center rounded-full border-2 bg-[#050608] transition-transform group-hover:scale-125 ${
                      head ? "border-[var(--mint)] shadow-[0_0_14px_var(--mint)]" : init ? "border-[var(--amber)]" : "border-zinc-500"
                    }`}
                    aria-hidden
                  >
                    {head && <span className="h-1.5 w-1.5 animate-ping rounded-full bg-[var(--mint)]" />}
                  </span>

                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className={`font-mono text-sm font-bold ${head ? "text-[var(--mint)]" : init ? "text-[var(--amber)]" : "text-zinc-300"}`}>
                      {item.month ? `${t(item.month, language)} ` : ""}
                      {item.year}
                    </span>
                    <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-500">{t(item.where, language)}</span>
                    {head && <span className="chip !text-[var(--mint)]">{language === "pt" ? "atual" : "now"}</span>}
                  </div>

                  <div className="panel mt-3 p-4 transition-colors group-hover:border-white/20 md:p-5">
                    <h3 className="text-lg font-bold text-zinc-50 md:text-xl">{t(item.title, language)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400 md:text-[15px]">{t(item.desc, language)}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.skills.map((s) => (
                        <span key={s} className="chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </m.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
