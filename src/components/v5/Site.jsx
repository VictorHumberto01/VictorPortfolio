"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";
import { asset } from "@/lib/asset";
import {
  t,
  LINKS,
  SECTIONS,
  HERO,
  ABOUT,
  STACK,
  JOURNEY,
  PROJECT_CATEGORIES,
  PROJECTS,
  UI,
  ARCHIVE,
} from "@/data/content";
import HeroName from "./HeroName";
import DotText from "./DotText";
import DotImage from "./DotImage";
import PixelIcon from "./PixelIcon";

const pad = (n) => String(n).padStart(2, "0");
const FACT_KEYS = {
  location: { en: "location", pt: "local" },
  coords: { en: "coords", pt: "coords" },
  education: { en: "education", pt: "formação" },
  languages: { en: "languages", pt: "idiomas" },
  timezone: { en: "timezone", pt: "fuso" },
  uptime: { en: "uptime", pt: "uptime" },
};
const NOISE = "#%&@*+=-:.";

// **bold** → <strong>
function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>
  );
}

// Text that scrambles through random ASCII whenever it changes.
function Scramble({ text, className = "" }) {
  const [shown, setShown] = useState(text);
  const from = useRef(text);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = from.current;
    const len = Math.max(a.length, text.length);
    let f = 0, raf = 0;
    const tick = () => {
      f++;
      const settled = reduced ? len : Math.floor(f / 1.6);
      let s = "";
      for (let i = 0; i < len; i++) {
        if (i < settled) s += text[i] ?? "";
        else if (i < settled + 6) s += text[i] === " " ? " " : NOISE[(Math.random() * NOISE.length) | 0];
        else s += a[i] ?? "";
      }
      setShown(s);
      if (settled < len) raf = requestAnimationFrame(tick);
      else from.current = text;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text]);
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

function Leader({ k, children, href, external }) {
  const body = (
    <>
      <span className="shrink-0">{k}</span>
      <span className="leader" aria-hidden="true" />
      <span className="min-w-0 text-right text-[var(--fg)]">{children}</span>
    </>
  );
  return href ? (
    <a href={href} {...(external ? { target: "_blank", rel: "noreferrer" } : {})} className="row-link flex items-baseline gap-2">
      {body}
    </a>
  ) : (
    <div className="flex items-baseline gap-2">{body}</div>
  );
}

// Section header: a small index line, then the title as a giant dotted slab.
function SectionHead({ n, id, lang, sub }) {
  const s = SECTIONS.find((x) => x.id === id);
  const word = t(s.label, lang).toUpperCase();
  return (
    <header className="mb-12 md:mb-16">
      <div className="mb-3 flex items-baseline gap-3 font-pixel text-[12px] uppercase tracking-[0.2em] text-[var(--dim)]">
        <span className="text-[var(--accent)]">{pad(n)}</span>
        <span>{word}</span>
        <span className="rule" aria-hidden="true" />
        {sub && <span className="hidden shrink-0 normal-case tracking-normal md:inline">{sub}</span>}
      </div>
      <DotText lines={[word]} className="h-[clamp(84px,15vw,230px)] w-full" />
    </header>
  );
}

function useActiveSection() {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return active;
}

function useCoarse() {
  const [coarse, setCoarse] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading a media query after hydration
    setCoarse(matchMedia("(pointer: coarse)").matches);
  }, []);
  return coarse;
}

// ── nav ─────────────────────────────────────────────────────────────────────
function Nav({ lang, setLanguage }) {
  const active = useActiveSection();
  return (
    <nav className="fixed inset-x-0 top-0 z-50 border-b border-dashed border-[var(--line)] bg-[var(--bg)]">
      <div className="mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-6 px-5 md:px-10">
        <a
          href="#home"
          className="flex items-center gap-2.5 font-pixel text-[13px] uppercase tracking-[0.2em] text-[var(--hi)] hover:text-[var(--accent)]"
        >
          <span className="h-2.5 w-2.5 bg-[var(--accent)]" aria-hidden="true" />
          Victor Humberto
        </a>
        <ul className="hidden items-center gap-1 font-pixel text-[12px] uppercase tracking-[0.14em] md:flex">
          {SECTIONS.slice(1).map((s, i) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className={`block px-2 py-1 ${active === s.id ? "bg-[var(--hi)] text-[var(--bg)]" : "text-[var(--dim)] hover:text-[var(--hi)]"}`}
              >
                <span className={active === s.id ? "" : "text-[var(--faint)]"}>{pad(i + 1)}</span> {t(s.label, lang)}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center font-pixel text-[12px] uppercase tracking-widest" role="group" aria-label="language">
          {["pt", "en"].map((l) => (
            <button
              key={l}
              onClick={() => setLanguage(l)}
              aria-pressed={lang === l}
              className={`px-2 py-1 ${lang === l ? "bg-[var(--accent)] text-black" : "text-[var(--dim)] hover:text-[var(--hi)]"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

// ── hero ────────────────────────────────────────────────────────────────────
function Phrases({ lang }) {
  const list = HERO.phrases[lang];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((x) => x + 1), 2800);
    return () => clearInterval(id);
  }, []);
  return <Scramble text={list[i % list.length]} className="text-[var(--accent)]" />;
}

function Hero({ lang }) {
  return (
    <section id="home" className="relative flex min-h-svh flex-col pt-12">
      <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pt-8 font-pixel text-[12px] uppercase tracking-[0.18em] text-[var(--dim)]">
          <span>{t(HERO.kicker, lang)}</span>
          <span className="text-[var(--faint)]">19.92°S 43.94°W</span>
        </div>

        <div className="relative mt-6 h-[clamp(140px,36vw,540px)] md:mt-8">
          <HeroName lines={["VICTOR", "HUMBERTO"]} label="Victor Humberto" />
        </div>

        <div className="mt-10 grid gap-10 pb-16 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-7">
            <p className="font-pixel text-[clamp(1.4rem,3vw,2.4rem)] leading-tight text-[var(--hi)]">
              {t(HERO.prefix, lang)} <Phrases key={lang} lang={lang} />
              <span className="caret" aria-hidden="true" />
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {HERO.tags.map((tag) => (
                <span key={t(tag, "en")} className="tag">
                  {t(tag, lang)}
                </span>
              ))}
            </div>
            <a href="#about" className="btn mt-8">
              {t(HERO.cta, lang)} <span aria-hidden="true">↓</span>
            </a>
          </div>
          <dl className="space-y-1.5 md:col-span-5 md:pt-2">
            {ABOUT.facts.map((f) => (
              <Leader key={f.key} k={t(FACT_KEYS[f.key] ?? f.key, lang)}>
                {t(f.value, lang)}
              </Leader>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

// ── about ───────────────────────────────────────────────────────────────────
function About({ lang }) {
  const [hover, setHover] = useState(false);
  return (
    <section id="about" className="section">
      <SectionHead n={1} id="about" lang={lang} sub={t(ABOUT.title, lang)} />
      <div className="flex items-end gap-5 md:gap-7">
        <figure
          className="w-24 shrink-0 md:w-32"
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
        >
          <DotImage src={asset("/profile.jpg")} alt="Victor Humberto" active={hover} vignette={0.62} className="aspect-[4/5] w-full" />
          <figcaption className="mt-2 font-pixel text-[10px] uppercase tracking-[0.16em] text-[var(--faint)]">
            {hover ? "24-bit" : "1-bit"}
          </figcaption>
        </figure>
        <h3 className="pb-6 font-pixel text-[clamp(1.3rem,2.6vw,2.2rem)] leading-tight text-[var(--hi)]">{t(ABOUT.title, lang)}</h3>
      </div>
      <div className="mt-10 max-w-[48rem] space-y-4">
        {ABOUT.paragraphs[lang].map((p, i) => (
          <p key={i}>
            <Rich text={p} />
          </p>
        ))}
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {ABOUT.competencies.map((c, i) => (
          <div key={i} className="box">
            <span className="box-label">
              {pad(i + 1)} {t(c.title, lang)}
            </span>
            <p>{t(c.desc, lang)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── stack ───────────────────────────────────────────────────────────────────
function Tile({ name }) {
  const [on, setOn] = useState(false);
  return (
    <li
      className="tile"
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      onFocus={() => setOn(true)}
      onBlur={() => setOn(false)}
      tabIndex={0}
    >
      <PixelIcon name={name} active={on} size={48} />
      <span className="mt-2 block text-center text-[11px] leading-tight">{name}</span>
    </li>
  );
}

function Stack({ lang }) {
  const total = STACK.reduce((n, g) => n + g.items.length, 0);
  return (
    <section id="stack" className="section">
      <SectionHead n={2} id="stack" lang={lang} sub={`${total} ${lang === "pt" ? "ferramentas" : "tools"}`} />
      <div className="space-y-10">
        {STACK.map((g, i) => (
          <div key={g.name} className="grid gap-4 md:grid-cols-12">
            <p className="font-pixel text-[12px] uppercase tracking-[0.18em] text-[var(--dim)] md:col-span-2 md:pt-3">
              <span className="text-[var(--faint)]">{pad(i + 1)}/</span>
              {g.name}
            </p>
            <ul className="flex flex-wrap gap-2 md:col-span-10">
              {g.items.map((it) => (
                <Tile key={it} name={it} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── journey ─────────────────────────────────────────────────────────────────
function Journey({ lang }) {
  const items = JOURNEY.items;
  const [active, setActive] = useState(0);
  const refs = useRef([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.dataset.i));
        }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  const cur = items[active];
  const bar = 24;
  const filled = Math.round(((items.length - active) / items.length) * bar);

  return (
    <section id="journey" className="section">
      <SectionHead n={3} id="journey" lang={lang} sub={t(JOURNEY.title, lang)} />
      <div className="grid gap-10 md:grid-cols-12">
        <aside className="hidden md:col-span-5 md:block">
          <div className="sticky top-24">
            <DotText lines={[cur.year]} label={cur.year} className="h-[clamp(120px,13vw,200px)] w-full" />
            <p className="mt-4 font-pixel text-[12px] uppercase tracking-[0.18em] text-[var(--dim)]">
              {cur.month ? t(cur.month, lang) + " · " : ""}
              {pad(active + 1)}/{pad(items.length)}
            </p>
            <p className="mt-2 whitespace-pre font-mono text-[13px] text-[var(--faint)]" aria-hidden="true">
              {items[items.length - 1].year} <span className="text-[var(--accent)]">{"▓".repeat(filled)}</span>
              {"░".repeat(bar - filled)} {items[0].year}
            </p>
          </div>
        </aside>
        <ol className="md:col-span-7">
          {items.map((it, i) => (
            <li
              key={i}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-i={i}
              className={`journey-item ${i === active ? "is-active" : ""}`}
            >
              <p className="mb-3 font-dot text-[28px] font-black leading-none text-[var(--hi)] md:hidden">
                {it.year}
                {it.month && <span className="ml-2 font-pixel text-[12px] font-normal text-[var(--dim)]">{t(it.month, lang)}</span>}
              </p>
              <div className="flex items-baseline gap-3">
                <span className="marker" aria-hidden="true">
                  {it.now ? "■" : "□"}
                </span>
                <h3 className="font-pixel text-[17px] leading-snug text-[var(--hi)]">
                  {t(it.title, lang)}
                  {it.now && (
                    <span className="ml-3 align-middle text-[11px] uppercase tracking-widest text-[var(--accent)]">● {t(UI.now, lang)}</span>
                  )}
                </h3>
              </div>
              <p className="mt-1 pl-7 text-[13px] text-[var(--dim)]">{t(it.where, lang)}</p>
              <p className="mt-3 pl-7">{t(it.desc, lang)}</p>
              <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 pl-7 text-[12px] text-[var(--dim)]">
                {it.skills.map((s) => (
                  <span key={s}>[{s}]</span>
                ))}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ── projects ────────────────────────────────────────────────────────────────
function useCentered(ref, enabled) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: "-40% 0px -40% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [enabled, ref]);
  return on;
}

function ProjectCard({ p, i, lang, touch }) {
  const [hover, setHover] = useState(false);
  const ref = useRef(null);
  const centered = useCentered(ref, touch); // phones: highlight whichever card sits mid-screen
  const active = hover || centered;
  const Tag = p.url ? "a" : "div";
  return (
    <li ref={ref} className={`project ${active ? "is-active" : ""}`}>
      <Tag
        {...(p.url ? { href: p.url, target: "_blank", rel: "noreferrer" } : {})}
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        onFocus={() => setHover(true)}
        onBlur={() => setHover(false)}
        className="block h-full outline-none"
      >
        <div className="relative border border-[var(--line)]">
          {p.banner ? (
            <div className="aspect-[16/10] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, no optimiser */}
              <img src={asset(p.banner)} alt={p.title} loading="lazy" decoding="async" className="shot h-full w-full object-cover" />
            </div>
          ) : (
            <div className="redacted aspect-[16/10] w-full p-6">
              <DotText lines={["NDA"]} className="h-full w-full" label={t(UI.confidential, lang)} />
            </div>
          )}
          <span className="absolute left-0 top-0 bg-[var(--bg)] px-2 py-1 font-pixel text-[11px] uppercase tracking-[0.16em] text-[var(--dim)]">
            {`4.${i + 1}`} · {t(PROJECT_CATEGORIES[p.category].label, lang)}
          </span>
        </div>
        <div className="pt-5">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="project-title font-pixel text-[clamp(1.2rem,2vw,1.6rem)] leading-tight text-[var(--hi)]">{p.title}</h3>
            <span className="shrink-0 font-pixel text-[12px] uppercase tracking-[0.14em] text-[var(--dim)]">
              {p.confidential ? `[${t(UI.confidential, lang)}]` : <span className="arrow">{t(UI.open, lang)} ↗</span>}
            </span>
          </div>
          {p.badge && <p className="mt-2 text-[12px] uppercase tracking-widest text-[var(--accent)]">● {t(p.badge, lang)}</p>}
          <p className="mt-3">{t(p.desc, lang)}</p>
          <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-[var(--dim)]">
            {p.stack.map((s) => (
              <span key={s}>[{s}]</span>
            ))}
          </p>
        </div>
      </Tag>
    </li>
  );
}

function Projects({ lang }) {
  const [filter, setFilter] = useState("all");
  const touch = useCoarse();
  const cats = useMemo(() => ["all", ...Object.keys(PROJECT_CATEGORIES).filter((c) => PROJECTS.some((p) => p.category === c))], []);
  const list = PROJECTS.filter((p) => filter === "all" || p.category === filter);
  return (
    <section id="projects" className="section">
      <SectionHead n={4} id="projects" lang={lang} sub={`${PROJECTS.length} ${t(UI.projects, lang)}`} />
      <div className="mb-10 flex flex-wrap gap-2 font-pixel text-[12px] uppercase tracking-[0.14em]" role="tablist">
        {cats.map((c) => {
          const n = c === "all" ? PROJECTS.length : PROJECTS.filter((p) => p.category === c).length;
          const on = filter === c;
          return (
            <button
              key={c}
              role="tab"
              aria-selected={on}
              onClick={() => setFilter(c)}
              className={`border px-3 py-1.5 ${
                on ? "border-[var(--hi)] bg-[var(--hi)] text-[var(--bg)]" : "border-[var(--line)] text-[var(--dim)] hover:border-[var(--dim)] hover:text-[var(--hi)]"
              }`}
            >
              {c === "all" ? t(UI.all, lang) : t(PROJECT_CATEGORIES[c].label, lang)} <span className="opacity-60">{pad(n)}</span>
            </button>
          );
        })}
      </div>
      <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {list.map((p) => (
          <ProjectCard key={p.slug} p={p} i={PROJECTS.indexOf(p)} lang={lang} touch={touch} />
        ))}
      </ul>
    </section>
  );
}

// ── contact ─────────────────────────────────────────────────────────────────
function Contact({ lang }) {
  const [copied, setCopied] = useState(false);
  const title = t(UI.contactTitle, lang).toUpperCase();
  const words = title.split(" ");
  const half = Math.ceil(words.length / 2);
  const lines = words.length > 2 ? [words.slice(0, half).join(" "), words.slice(half).join(" ")] : [title];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };
  return (
    <section id="contact" className="section pb-10">
      <div className="mb-3 flex items-baseline gap-3 font-pixel text-[12px] uppercase tracking-[0.2em] text-[var(--dim)]">
        <span className="text-[var(--accent)]">05</span>
        <span>{t(SECTIONS[5].label, lang)}</span>
        <span className="rule" aria-hidden="true" />
      </div>
      <DotText lines={lines} label={t(UI.contactTitle, lang)} className="h-[clamp(150px,24vw,380px)] w-full" />
      <div className="mt-12 grid gap-10 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="max-w-[34rem]">{t(UI.contactSub, lang)}</p>
          <a href={`mailto:${LINKS.email}`} className="email mt-6 block break-all font-pixel text-[clamp(1.2rem,2.8vw,2.2rem)] leading-tight">
            {LINKS.email}
          </a>
          <button onClick={copy} className="mt-3 font-pixel text-[12px] uppercase tracking-[0.16em] text-[var(--dim)] hover:text-[var(--hi)]">
            [{copied ? t(UI.copied, lang) : t(UI.copy, lang)}]
          </button>
        </div>
        <div className="space-y-1.5 md:col-span-5 md:pt-2">
          <Leader k="github" href={LINKS.github} external>
            VictorHumberto01 ↗
          </Leader>
          <Leader k="linkedin" href={LINKS.linkedin} external>
            victor-gonçalves ↗
          </Leader>
          <Leader k="email" href={`mailto:${LINKS.email}`}>
            ↗
          </Leader>
          <Leader k={lang === "pt" ? "local" : "location"}>Belo Horizonte, BR</Leader>
        </div>
      </div>
    </section>
  );
}

export default function Site() {
  const { language: lang, setLanguage } = useLanguage();
  return (
    <div className="v5">
      <Nav lang={lang} setLanguage={setLanguage} />
      <Hero lang={lang} />
      <main className="mx-auto max-w-[1440px] px-5 md:px-10">
        <About lang={lang} />
        <Stack lang={lang} />
        <Journey lang={lang} />
        <Projects lang={lang} />
        <Contact lang={lang} />
        <footer className="flex flex-col gap-3 border-t border-dashed border-[var(--line)] py-8 text-[12px] text-[var(--dim)] sm:flex-row sm:justify-between">
          <span>{t(UI.footer, lang)}</span>
          <span className="shrink-0 whitespace-nowrap">
            {t(UI.archive, lang)}:
            {ARCHIVE.map((a) => (
              <Link key={a.v} href={a.path} className="ml-2 hover:text-[var(--hi)]">
                {a.v}
              </Link>
            ))}
          </span>
        </footer>
      </main>
    </div>
  );
}
