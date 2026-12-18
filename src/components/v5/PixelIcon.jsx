"use client";

import { useEffect, useRef, useState } from "react";
import {
  SiDjango,
  SiFastify,
  SiSpringboot,
  SiRedis,
  SiCelery,
  SiApachecouchdb,
  SiNginx,
  SiCloudflare,
  SiLinux,
  SiKotlin,
} from "react-icons/si";
import { pixelSprite } from "./engine";
import { asset } from "@/lib/asset";

// Logo source per tech: a file in /public/icons, or a react-icons glyph.
// Anything missing gets a two-letter monogram.
const ICONS = {
  Swift: "/icons/swift.svg",
  SwiftUI: "/icons/swift.svg",
  Kotlin: SiKotlin,
  "Kotlin Multiplatform": SiKotlin,
  React: "/icons/react.svg",
  "Next.js": "/icons/next.svg",
  TypeScript: "/icons/typescript.svg",
  "Tailwind CSS": "/icons/tailwind.svg",
  "HTML5/CSS3": "/icons/html-css.svg",
  JavaScript: "/icons/javascript.svg",
  Python: "/icons/python.svg",
  Django: SiDjango,
  Fastify: SiFastify,
  Express: "/icons/express.svg",
  "Spring Boot": SiSpringboot,
  Go: "/icons/go.svg",
  PostgreSQL: "/icons/postgresql.svg",
  Redis: SiRedis,
  MySQL: "/icons/mysql.svg",
  MongoDB: "/icons/mongodb.svg",
  SQLite: "/icons/sqlite.svg",
  CouchDB: SiApachecouchdb,
  Celery: SiCelery,
  Docker: "/icons/docker.svg",
  Git: "/icons/git.svg",
  Linux: SiLinux,
  Nginx: SiNginx,
  Cloudflare: SiCloudflare,
  "CI/CD": "/icons/cicd.svg",
  Jest: "/icons/jest.svg",
};

const monogram = (name) => {
  const letters = name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><text x="8" y="12" font-family="monospace" font-size="10" font-weight="700" text-anchor="middle" fill="#fff">${letters}</text></svg>`;
};

/** A tech logo as a 16×16 sprite: dithered grey at rest, accent when `active`. */
export default function PixelIcon({ name, active = false, size = 48 }) {
  const glyph = useRef(null);
  const [sprite, setSprite] = useState(null);
  const icon = ICONS[name];

  useEffect(() => {
    let svg;
    if (typeof icon === "string") svg = asset(icon);
    else if (icon) {
      const el = glyph.current?.querySelector("svg");
      if (!el) return;
      svg = el.outerHTML.replaceAll("currentColor", "#fff");
      if (!svg.includes("xmlns=")) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    } else svg = monogram(name);
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent").trim() || "#ff4d1a";
    let live = true;
    pixelSprite(name, svg, 16, accent)
      .then((s) => live && setSprite(s))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [icon, name]);

  const Glyph = typeof icon === "function" ? icon : null;
  return (
    <span className="relative inline-block" style={{ width: size, height: size }} aria-hidden="true">
      {Glyph && (
        <span ref={glyph} className="hidden">
          <Glyph size={64} />
        </span>
      )}
      {sprite && (
        <>
          {/* both sprites stay mounted so hover in and out cross-fade */}
          {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
          <img src={sprite.mono} alt="" width={size} height={size} className={`sprite absolute inset-0 ${active ? "opacity-0" : "opacity-100"}`} />
          {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
          <img src={sprite.color} alt="" width={size} height={size} className={`sprite absolute inset-0 ${active ? "opacity-100" : "opacity-0"}`} />
        </>
      )}
    </span>
  );
}
