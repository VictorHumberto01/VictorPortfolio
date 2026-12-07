"use client";

import { useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { PROJECTS, PROJECT_CATEGORIES, UI, t } from "@/data/content";
import { SectionHeader, TechIcon } from "../primitives";

function ProjectCard({ p, index }) {
  const { language } = useLanguage();
  const ref = useRef(null);
  const cat = PROJECT_CATEGORIES[p.category];

  // 3D tilt + glare following the pointer
  const onMove = (e) => {
    const el = ref.current;
    if (!el || e.pointerType === "touch") return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
    el.style.setProperty("--gx", `${x * 100}%`);
    el.style.setProperty("--gy", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const Tag = p.url ? "a" : "div";

  return (
    <m.div
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.06 }}
      className="tilt-wrap"
    >
      <Tag
        ref={ref}
        href={p.url}
        target={p.url ? "_blank" : undefined}
        rel={p.url ? "noreferrer" : undefined}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="project-card panel group flex h-full flex-col"
        style={{ "--c": cat.color }}
      >
        <div className="relative aspect-[16/9] overflow-hidden border-b border-white/5 bg-black">
          {p.banner ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.banner}
              alt={p.title}
              width={960}
              height={540}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover opacity-70 grayscale transition duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
            />
          ) : (
            <div className="redacted grid h-full place-items-center font-mono text-xs text-zinc-500">
              <div className="space-y-2 text-center">
                <div className="text-zinc-300">█████ ███ ██████</div>
                <div>{t(UI.confidential, language)}</div>
                <div className="text-zinc-700">██ ████████ ███</div>
              </div>
            </div>
          )}
          <div className="crt-lines pointer-events-none absolute inset-0 opacity-60" />
          {(p.confidential || p.badge) && (
            <span
              className="absolute left-3 top-3 rounded bg-black/70 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider backdrop-blur"
              style={{ color: p.confidential ? "var(--pink)" : "var(--amber)" }}
            >
              ● {p.confidential ? "NDA" : t(p.badge, language)}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-bold text-zinc-50">{p.title}</h3>
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider" style={{ color: cat.color }}>
              {t(cat.label, language)}
            </span>
          </div>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{t(p.desc, language)}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {p.stack.map((s) => (
              <span key={s} className="chip">
                <TechIcon name={s} className="h-3 w-3" />
                {s}
              </span>
            ))}
          </div>
          {p.url && (
            <div className="mt-4 flex items-center gap-2 font-mono text-xs text-zinc-500 transition group-hover:text-[var(--c)]">
              {t(UI.open, language)} <span className="transition-transform group-hover:translate-x-1">↗</span>
            </div>
          )}
        </div>
        <span className="glare" aria-hidden />
      </Tag>
    </m.div>
  );
}

export default function Projects() {
  const { language } = useLanguage();
  const [filter, setFilter] = useState("all");
  const list = filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  const flags = [["all", t(UI.all, language)], ...Object.entries(PROJECT_CATEGORIES).map(([k, v]) => [k, t(v.label, language)])];

  return (
    <section id="projects" data-section className="relative py-28 md:py-40">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <SectionHeader index="04" eyebrow={language === "pt" ? "projetos" : "projects"} title={language === "pt" ? "Coisas que construí" : "Things I've built"}>
          <p className="mt-4 font-mono text-xs text-zinc-500">
            {list.length} {t(UI.projects, language)}
          </p>
        </SectionHeader>

        <div className="mb-10 flex flex-wrap gap-2 font-mono text-xs" role="tablist">
          {flags.map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={filter === key}
              onClick={() => setFilter(key)}
              className={`rounded-full border px-3 py-1.5 transition ${
                filter === key ? "border-[var(--mint)] bg-[var(--mint)] text-black" : "border-white/10 bg-black/40 text-zinc-400 backdrop-blur hover:border-white/30 hover:text-zinc-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <m.div layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <ProjectCard key={p.slug} p={p} index={i} />
            ))}
          </AnimatePresence>
        </m.div>
      </div>
    </section>
  );
}
