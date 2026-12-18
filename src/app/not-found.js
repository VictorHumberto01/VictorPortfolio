"use client";

import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";

const COPY = {
  en: { msg: "Nothing here. Only ruins.", back: "back to the start" },
  pt: { msg: "Nada aqui. Só ruínas.", back: "voltar ao início" },
};

const ART = String.raw`
   .:::::::::::.
   |___________|
     | | | | |
     | | | | |
     | | | |
     | | |    .
     | |  . :
   __|_|__:.:.__
`;

export default function NotFound() {
  const { language } = useLanguage();
  const c = COPY[language] ?? COPY.en;
  return (
    <main className="v5 grid min-h-svh place-items-center px-6">
      <div className="text-center">
        <pre className="inline-block text-left text-[12px] leading-[1.2] text-[var(--dim)]" aria-hidden="true">
          {ART}
        </pre>
        <h1 className="mt-6 font-dot text-7xl font-black text-[var(--hi)]">404</h1>
        <p className="mt-4">{c.msg}</p>
        <Link href="/" className="link mt-8 inline-block text-[var(--hi)]">
          ← {c.back}
        </Link>
      </div>
    </main>
  );
}
