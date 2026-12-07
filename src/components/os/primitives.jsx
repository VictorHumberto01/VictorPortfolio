"use client";

import { useRef } from "react";
import { m, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { TECH_ICONS } from "@/lib/techIcons";

// Moves its children vertically at a different rate than the page scroll.
// speed > 0 drifts up faster than content, speed < 0 lags behind.
export function Parallax({ speed = 0.2, className = "", children, as = "div", style, ...rest }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [speed * 300, speed * -300]);
  const Comp = m[as];
  return (
    <Comp ref={ref} className={className} style={{ ...style, y: reduced ? 0 : y, willChange: "transform" }} {...rest}>
      {children}
    </Comp>
  );
}

// Renders **bold** segments as highlighted <strong> without dangerouslySetInnerHTML.
export function Rich({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") ? (
      <strong key={i} className="font-semibold text-[var(--mint)]">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export function SectionHeader({ index, eyebrow, title, children }) {
  return (
    <header className="relative mb-12 md:mb-16">
      <Parallax
        speed={0.35}
        className="pointer-events-none absolute -top-16 left-0 select-none font-mono text-[9rem] font-black leading-none md:-top-24 md:text-[14rem] outline-text"
        aria-hidden="true"
      >
        {index}
      </Parallax>
      <m.p
        initial={{ opacity: 0, x: -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.5 }}
        className="relative flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-zinc-500"
      >
        <span className="text-[var(--mint)]">{index}</span>
        <span className="h-px w-8 bg-zinc-600" />
        {eyebrow}
      </m.p>
      <m.h2
        initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, delay: 0.1 }}
        className="glitch relative mt-3 text-4xl font-black tracking-tight text-zinc-50 md:text-6xl"
        data-text={title}
      >
        {title}
      </m.h2>
      {children}
    </header>
  );
}

export function TechIcon({ name, className = "h-4 w-4" }) {
  const icon = TECH_ICONS[name];
  if (!icon) return null;
  if (typeof icon === "string") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={icon} alt="" width={16} height={16} className={`${className} object-contain`} loading="lazy" decoding="async" />;
  }
  const Icon = icon;
  return <Icon className={className} />;
}
