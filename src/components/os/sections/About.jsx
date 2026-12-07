"use client";

import { m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { ABOUT, t } from "@/data/content";
import { SectionHeader, Rich, Parallax } from "../primitives";

const FACT_LABELS = {
  location: { en: "location", pt: "local" },
  coords: { en: "coords", pt: "coords" },
  education: { en: "education", pt: "formação" },
  languages: { en: "languages", pt: "idiomas" },
  timezone: { en: "timezone", pt: "fuso" },
  uptime: { en: "since", pt: "desde" },
};

const reveal = (d = 0) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.7, delay: d, ease: [0.2, 0.7, 0.2, 1] },
});

export default function About() {
  const { language } = useLanguage();
  const paragraphs = ABOUT.paragraphs[language];

  return (
    <section id="about" data-section className="relative py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:px-12 lg:grid-cols-12">
        <div className="relative hidden lg:col-span-5 lg:block">
          <Parallax speed={-0.25} className="sticky top-1/3 font-mono text-[10px] leading-relaxed text-zinc-500">
            <div className="flex items-center gap-2 text-zinc-300">
              fig.01 — home node <span className="h-px w-10 bg-zinc-500" />
            </div>
            <div>lat -19.9167 · lon -43.9345</div>
            <div className="text-[var(--mint)]">● belo horizonte, mg</div>
          </Parallax>
        </div>

        <div className="lg:col-span-7">
          <SectionHeader index="01" eyebrow={language === "pt" ? "sobre" : "about"} title={t(ABOUT.title, language)} />

          <m.div {...reveal()}>
            <div className="panel space-y-4 p-6 text-[15px] leading-relaxed text-zinc-300 md:p-8 md:text-base">
              {paragraphs.map((p, i) => (
                <p key={i}>
                  <Rich text={p} />
                </p>
              ))}
            </div>
          </m.div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <m.div {...reveal(0.1)}>
              <dl className="panel h-full divide-y divide-white/5 px-5 py-2">
                {ABOUT.facts.map((f) => (
                  <div key={f.key} className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="font-mono text-[10px] uppercase tracking-widest text-zinc-500">{FACT_LABELS[f.key][language]}</dt>
                    <dd className="text-right text-sm text-zinc-200">{t(f.value, language)}</dd>
                  </div>
                ))}
              </dl>
            </m.div>

            <div className="flex flex-col gap-3">
              {ABOUT.competencies.map((c, i) => (
                <m.div key={i} {...reveal(0.15 + i * 0.08)} className="panel tilt-hover group p-4">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-[var(--mint)]">0{i + 1}</span>
                    <h3 className="font-semibold text-zinc-100">{t(c.title, language)}</h3>
                  </div>
                  <p className="mt-1.5 pl-7 text-sm text-zinc-400">{t(c.desc, language)}</p>
                </m.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
