"use client";

import { useEffect, useState } from "react";
import { m, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { HERO, LINKS, t } from "@/data/content";
import { scrollToSection } from "../hooks";

function Typewriter({ phrases }) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const full = phrases[i % phrases.length];
    let id;
    if (!deleting && text === full) id = setTimeout(() => setDeleting(true), 1600);
    else if (deleting && text === "") {
      id = setTimeout(() => {
        setDeleting(false);
        setI((n) => n + 1);
      }, 200);
    } else id = setTimeout(() => setText(full.slice(0, text.length + (deleting ? -1 : 1))), deleting ? 28 : 55);
    return () => clearTimeout(id);
  }, [text, deleting, i, phrases]);

  // restart cleanly when the language (and thus the phrase list) changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reset typing on language switch
    setText("");
    setDeleting(false);
  }, [phrases]);

  return (
    <span className="text-[var(--mint)]">
      {text}
      <span className="caret" />
    </span>
  );
}

const fadeUp = (d) => ({
  initial: { opacity: 0, y: 30, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.9, delay: d, ease: [0.2, 0.7, 0.2, 1] },
});

export default function Hero() {
  const { language } = useLanguage();
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const yName = useTransform(scrollY, [0, 900], [0, reduced ? 0 : -260]);
  const yMeta = useTransform(scrollY, [0, 900], [0, reduced ? 0 : -120]);
  const yFig = useTransform(scrollY, [0, 900], [0, reduced ? 0 : 160]);
  const fade = useTransform(scrollY, [0, 600], [1, 0]);

  return (
    <section id="home" data-section className="relative flex min-h-[100svh] items-center overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-6 pt-24 md:px-12">
        <m.div style={{ y: yMeta, opacity: fade, willChange: "transform, opacity" }} className="mb-6 flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-400 md:text-xs">
          {HERO.tags.map((tag, i) => (
            <m.span key={i} {...fadeUp(0.15 + i * 0.05)} className="chip">
              {t(tag, language)}
            </m.span>
          ))}
        </m.div>

        <m.div style={{ y: yName, willChange: "transform" }}>
          <div className="mouse-layer" style={{ "--depth": "-14px" }}>
            <h1 className="select-none font-black uppercase leading-[0.82] tracking-[-0.06em] text-zinc-50">
              <m.span {...fadeUp(0.2)} className="glitch block text-[15.5vw] md:text-[10.5vw] xl:text-[9.5rem]" data-text="Victor">
                Victor
              </m.span>
              <m.span {...fadeUp(0.32)} className="outline-hero block text-[15.5vw] md:text-[10.5vw] xl:text-[9.5rem]">
                Humberto
              </m.span>
            </h1>
          </div>
        </m.div>

        <m.div style={{ y: yMeta, opacity: fade, willChange: "transform, opacity" }} className="mt-8 max-w-xl">
          <m.p {...fadeUp(0.5)} className="text-lg text-zinc-300 md:text-2xl">
            <span className="text-zinc-400">{t(HERO.prefix, language)} </span>
            <Typewriter phrases={HERO.phrases[language]} />
          </m.p>
          <m.p {...fadeUp(0.6)} className="mt-3 text-sm text-zinc-400 md:text-base">
            {t(HERO.kicker, language)}
          </m.p>

          <m.div {...fadeUp(0.75)} className="mt-8 flex flex-wrap items-center gap-3">
            <button onClick={() => scrollToSection("about")} className="btn-primary">
              {t(HERO.cta, language)} <span aria-hidden>↓</span>
            </button>
            <a href={LINKS.github} target="_blank" rel="noreferrer" className="btn-ghost">
              github <span aria-hidden>↗</span>
            </a>
            <a href={`mailto:${LINKS.email}`} className="btn-ghost">
              email <span aria-hidden>↗</span>
            </a>
          </m.div>

        </m.div>
      </div>

      {/* annotation pointing at the 3D core */}
      <m.div
        style={{ y: yFig, opacity: fade, willChange: "transform, opacity" }}
        className="pointer-events-none absolute right-[6%] top-[22%] hidden font-mono text-[10px] leading-relaxed text-zinc-500 lg:block"
        aria-hidden="true"
      >
        <div className="mouse-layer" style={{ "--depth": "10px" }}>
          <div className="flex items-center gap-2 text-zinc-300">
            <span className="h-px w-10 bg-zinc-500" /> fig.00 — reactor core
          </div>
          <div className="pl-12">IcosahedronGeometry(1.55, 7)</div>
          <div className="pl-12">simplex3d displacement · bloom</div>
        </div>
      </m.div>

      <m.button
        style={{ opacity: fade }}
        onClick={() => scrollToSection("about")}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-zinc-500"
        aria-label="Scroll down"
      >
        scroll
        <span className="scroll-line" />
      </m.button>
    </section>
  );
}
