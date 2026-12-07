"use client";

import { m } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { STACK } from "@/data/content";
import { os } from "@/lib/osStore";
import { SectionHeader, TechIcon } from "../primitives";

// keep in sync with the graph palette in scene/objects.js
const GROUP_COLOR = ["var(--pink)", "var(--mint)", "var(--cyan)", "var(--amber)", "var(--violet)"];

export default function Stack() {
  const { language } = useLanguage();

  return (
    <section id="stack" data-section className="relative py-28 md:py-40">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 md:px-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeader
            index="02"
            eyebrow="stack"
            title={language === "pt" ? "Meu arsenal" : "Tools of the trade"}
          />

          <div className="space-y-8">
            {STACK.map((group, gi) => (
              <m.div
                key={group.name}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.6, delay: gi * 0.05 }}
              >
                <div className="mb-3 flex items-baseline gap-3 font-mono text-xs uppercase tracking-widest">
                  <span style={{ color: GROUP_COLOR[gi % GROUP_COLOR.length] }} className="font-bold">
                    {group.name}
                  </span>
                  <span className="text-zinc-600">{group.items.length}</span>
                </div>
                <div className="flex flex-wrap gap-2" style={{ "--c": GROUP_COLOR[gi % GROUP_COLOR.length] }}>
                  {group.items.map((name, i) => (
                    <m.span
                      key={name}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.1 + i * 0.03, type: "spring", stiffness: 300, damping: 20 }}
                      className="stack-tile"
                      onPointerEnter={() => (os.state.hoverTech = name)}
                      onPointerLeave={() => (os.state.hoverTech = null)}
                    >
                      <TechIcon name={name} className="h-4 w-4" />
                      {name}
                    </m.span>
                  ))}
                </div>
              </m.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
