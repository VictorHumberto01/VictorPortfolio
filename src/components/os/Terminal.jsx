"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { os } from "@/lib/osStore";
import { LINKS, PROJECTS, STACK, JOURNEY, SECTIONS, PROJECT_CATEGORIES, t, sha } from "@/data/content";
import { scrollToSection } from "./hooks";

const LOGO = String.raw`
 __      __ _    _
 \ \    / /| |  | |
  \ \  / / | |__| |
   \ \/ /  |  __  |
    \  /   | |  | |
     \/    |_|  |_|`;

const L = (en, pt) => ({ en, pt });

const HELP = [
  ["help", L("list commands", "lista os comandos")],
  ["whoami", L("who is this guy", "quem é esse cara")],
  ["neofetch", L("system info, the nerd way", "informações do sistema, do jeito nerd")],
  ["ls projects | ls stack", L("list things", "lista coisas")],
  ["open <project>", L("open a project in a new tab", "abre um projeto em nova aba")],
  ["git log", L("career history", "histórico da carreira")],
  ["goto <section>", L("fly to a section", "voa até uma seção")],
  ["contact", L("ways to reach me", "formas de falar comigo")],
  ["lang en|pt", L("switch language", "troca o idioma")],
  ["hyperdrive", L("you know you want to", "você sabe que quer")],
  ["clear", L("clear the screen", "limpa a tela")],
];

let uid = 0;
const line = (content, kind = "out") => ({ id: ++uid, content, kind });

export default function Terminal({ onClose, autoFocus = false, className = "" }) {
  const { language, setLanguage } = useLanguage();
  const lang = language;
  const [lines, setLines] = useState(() => [
    line(L("VICTOR.OS tty1 — type `help` to start.", "VICTOR.OS tty1 — digite `help` para começar."), "sys"),
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState([]);
  const [hIndex, setHIndex] = useState(-1);
  const inputRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus({ preventScroll: true });
  }, [autoFocus]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const print = (...items) => setLines((prev) => [...prev, ...items.map((i) => (i && i.id ? i : line(i)))]);

  const run = (raw) => {
    const cmdline = raw.trim();
    const echo = line(cmdline, "cmd");
    if (!cmdline) return setLines((p) => [...p, echo]);
    setHistory((h) => [cmdline, ...h].slice(0, 50));
    setHIndex(-1);
    const [cmd, ...args] = cmdline.split(/\s+/);
    const arg = args.join(" ").toLowerCase();
    const out = [];
    const say = (x, kind) => out.push(line(x, kind));

    switch (cmd.toLowerCase()) {
      case "help":
      case "?":
        HELP.forEach(([c, d]) => say(<><span className="text-[var(--mint)]">{c.padEnd(24, " ")}</span>{t(d, lang)}</>));
        say(L("…and a few hidden ones.", "…e alguns escondidos."), "dim");
        break;
      case "whoami":
        say(L(
          "Victor Humberto — full-stack & mobile developer at dti digital (Swift, SwiftUI, Kotlin Multiplatform), CS student at IFMG. Belo Horizonte, BR.",
          "Victor Humberto — desenvolvedor full-stack & mobile na dti digital (Swift, SwiftUI, Kotlin Multiplatform), estudante de CC no IFMG. Belo Horizonte, BR."
        ));
        break;
      case "neofetch":
      case "fastfetch": {
        const years = new Date().getFullYear() - 2021;
        const info = [
          ["", "victor@os"],
          ["", "---------"],
          ["OS", "Fedora Linux & macOS"],
          ["Host", "Belo Horizonte, BR (UTC-3)"],
          ["Uptime", `${years} ${lang === "pt" ? "anos programando" : "years coding"}`],
          ["Shell", "zsh + way too many aliases"],
          ["Packages", `${STACK.reduce((a, g) => a + g.items.length, 0)} (stack), ${PROJECTS.length} (projects)`],
          ["Role", "Full-stack · Mobile (Swift, SwiftUI, KMP)"],
          ["Langs", "PT-BR, EN (C1)"],
          ["Fuel", "☕ coffee (critical dependency)"],
        ];
        say(
          <div className="flex flex-col gap-4 sm:flex-row">
            <pre className="text-[var(--mint)] leading-tight">{LOGO}</pre>
            <div>
              {info.map(([k, v], i) => (
                <div key={i}>
                  {k && <span className="text-[var(--cyan)]">{k}: </span>}
                  <span className={k ? "" : "text-[var(--mint)] font-bold"}>{v}</span>
                </div>
              ))}
              <div className="mt-2 flex gap-1">
                {["#ff5c8a", "#ffc857", "#7cffb2", "#5ce1ff", "#c792ea", "#e4e4e7"].map((c) => (
                  <span key={c} className="inline-block h-3 w-5" style={{ background: c }} />
                ))}
              </div>
            </div>
          </div>
        );
        break;
      }
      case "ls":
      case "ll": {
        if (arg.startsWith("stack") || arg.startsWith("skills")) {
          STACK.forEach((g) => say(<><span className="text-[var(--cyan)]">{g.name}/</span>  {g.items.join("  ")}</>));
        } else if (!arg || arg.startsWith("proj")) {
          if (!arg) say(<><span className="text-[var(--cyan)]">projects/  stack/  journey.log  about.md  </span><span className="text-zinc-600">.secrets</span></>);
          else
            PROJECTS.forEach((p) =>
              say(<><span style={{ color: PROJECT_CATEGORIES[p.category].color }}>{p.slug.padEnd(14, " ")}</span>{p.title}{p.confidential ? " [NDA]" : ""}</>)
            );
        } else if (arg.startsWith("-a") || arg.includes(".secrets")) {
          say(".  ..  .secrets  projects/  stack/  journey.log  about.md");
        } else say(`ls: ${arg}: No such file or directory`, "err");
        break;
      }
      case "cat":
        if (arg.includes("secret")) say(L("Permission denied. Nice try though. (hint: ↑↑↓↓←→←→BA)", "Permissão negada. Boa tentativa. (dica: ↑↑↓↓←→←→BA)"), "err");
        else if (arg.includes("about")) { say(L("Opening about.md…", "Abrindo about.md…")); scrollToSection("about"); }
        else if (arg.includes("journey")) { say(L("Opening journey.log…", "Abrindo journey.log…")); scrollToSection("journey"); }
        else say(`cat: ${arg || "?"}: No such file`, "err");
        break;
      case "open": {
        const p = PROJECTS.find((x) => x.slug === arg || x.title.toLowerCase() === arg || x.title.toLowerCase().startsWith(arg));
        if (!arg) say("usage: open <project>  (try `ls projects`)", "dim");
        else if (!p) say(`open: ${arg}: project not found`, "err");
        else if (!p.url) say(L(`${p.title} is under NDA. My lips are sealed. 🤐`, `${p.title} está sob NDA. Meus lábios estão selados. 🤐`), "err");
        else { say(L(`Spawning ${p.title}…`, `Abrindo ${p.title}…`)); window.open(p.url, "_blank", "noopener,noreferrer"); }
        break;
      }
      case "git":
        if (args[0] === "log") {
          JOURNEY.items.forEach((j, i) =>
            say(<><span className="text-[var(--amber)]">{sha(t(j.title, "en"))}</span>{i === 0 && <span className="text-[var(--cyan)]"> (HEAD → main)</span>} <span className="text-zinc-500">{j.year}</span> {t(j.title, lang)}</>)
          );
        } else if (args[0] === "blame") say(L("It was the intern. (I was the intern.)", "Foi o estagiário. (Eu era o estagiário.)"));
        else if (args[0] === "push" && args.includes("--force")) say(L("Whoa. Not on main, friend.", "Opa. Na main não, amigo."), "err");
        else say(`git: '${args[0] || ""}' — try 'git log'`, "dim");
        break;
      case "goto":
      case "cd": {
        const s = SECTIONS.find((x) => x.id === arg || t(x.label, lang) === arg || t(x.label, "en") === arg);
        if (cmd === "cd" && (!arg || arg === "~")) { scrollToSection("home"); break; }
        if (!s) say(`${cmd}: ${arg}: ${lang === "pt" ? "seção desconhecida" : "unknown section"} (${SECTIONS.map((x) => x.id).join(", ")})`, "err");
        else { say(`→ ${s.id}`); scrollToSection(s.id); onClose?.(); }
        break;
      }
      case "contact":
        say(<>email     <a className="term-link" href={`mailto:${LINKS.email}`}>{LINKS.email}</a></>);
        say(<>github    <a className="term-link" href={LINKS.github} target="_blank" rel="noreferrer">github.com/VictorHumberto01</a></>);
        say(<>linkedin  <a className="term-link" href={LINKS.linkedin} target="_blank" rel="noreferrer">linkedin.com/in/victor-gonçalves</a></>);
        break;
      case "email":
      case "mail":
        window.location.href = `mailto:${LINKS.email}`;
        say(L("Opening your mail client…", "Abrindo seu cliente de e-mail…"));
        break;
      case "github":
      case "linkedin":
        window.open(LINKS[cmd.toLowerCase()], "_blank", "noopener,noreferrer");
        say(`→ ${cmd}`);
        break;
      case "lang":
        if (arg === "en" || arg === "pt") { setLanguage(arg); say(arg === "pt" ? "Idioma: português 🇧🇷" : "Language: English 🇺🇸"); }
        else say("usage: lang en|pt", "dim");
        break;
      case "hyperdrive":
      case "warp":
        os.set({ hyper: !os.state.hyper });
        say(os.state.hyper ? L("⚡ HYPERDRIVE ENGAGED", "⚡ HIPERPROPULSÃO ATIVADA") : L("Back to impulse speed.", "De volta à velocidade de impulso."), os.state.hyper ? "ok" : "out");
        break;
      case "clear":
      case "cls":
        setLines([]);
        return;
      case "history":
        [...history].reverse().forEach((h, i) => say(`${String(i + 1).padStart(4, " ")}  ${h}`));
        break;
      case "date":
        say(new Date().toLocaleString(lang === "pt" ? "pt-BR" : "en-US", { timeZone: "America/Sao_Paulo", dateStyle: "full", timeStyle: "medium" }) + " (BRT)");
        break;
      case "echo":
        say(args.join(" "));
        break;
      case "pwd":
        say("/home/victor/portfolio");
        break;
      case "uname":
        say("VictorOS 4.0.0 victor-portfolio x86_64 three.js/r187");
        break;
      case "ping":
        say(`PING ${args[0] || "victor"}: 64 bytes, time=0.42ms — ${lang === "pt" ? "tô online" : "I'm online"} ✅`);
        break;
      case "sudo":
        if (args.join(" ").includes("hire")) {
          say(L("Permission granted. Sending you to my inbox… 📬", "Permissão concedida. Te mandando pra minha caixa de entrada… 📬"), "ok");
          setTimeout(() => (window.location.href = `mailto:${LINKS.email}?subject=Let's%20work%20together`), 600);
        } else say(L("victor is not in the sudoers file. This incident will be reported. (try `sudo hire-me`)", "victor não está no arquivo sudoers. Este incidente será reportado. (tente `sudo hire-me`)"), "err");
        break;
      case "rm":
        say(L("Nice try. This portfolio is immutable. 🛡️", "Boa tentativa. Este portfólio é imutável. 🛡️"), "err");
        break;
      case "vim":
      case "vi":
      case "nano":
      case "emacs":
        say(L("You are now trapped forever. Just kidding — type :q", "Agora você está preso para sempre. Brincadeira — digite :q"), "dim");
        break;
      case ":q":
      case ":q!":
      case ":wq":
      case "exit":
      case "quit":
        if (onClose) onClose();
        else say(L("Nowhere to go — you're already home.", "Não tem pra onde ir — você já está em casa."), "dim");
        break;
      case "coffee":
      case "brew":
        say("   ( (\n    ) )\n  ........\n  |      |]\n  \\      /\n   `----'");
        say(L("Brewing… dependency satisfied.", "Passando… dependência satisfeita."), "ok");
        break;
      case "42":
        say(L("The answer to life, the universe and everything. Also my favourite port.", "A resposta para a vida, o universo e tudo mais."), "ok");
        break;
      case "matrix":
        say(L("Wake up, Neo… (try `hyperdrive`)", "Acorda, Neo… (tente `hyperdrive`)"), "ok");
        break;
      default:
        say(`zsh: command not found: ${cmd}`, "err");
    }
    setLines((p) => [...p, echo, ...out]);
  };

  const onKeyDown = (e) => {
    e.stopPropagation();
    if (e.key === "Enter") {
      run(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const i = Math.min(hIndex + 1, history.length - 1);
      if (history[i] !== undefined) { setHIndex(i); setInput(history[i]); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const i = hIndex - 1;
      setHIndex(Math.max(i, -1));
      setInput(i >= 0 ? history[i] : "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      const words = ["help", "whoami", "neofetch", "ls", "open", "git log", "goto", "contact", "lang", "hyperdrive", "clear", "sudo hire-me", ...PROJECTS.map((p) => `open ${p.slug}`), ...SECTIONS.map((s) => `goto ${s.id}`)];
      const m = words.filter((w) => w.startsWith(input.toLowerCase()));
      if (m.length === 1) setInput(m[0] + " ");
      else if (m.length > 1) print(line(m.join("   "), "dim"));
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    } else if (e.key === "Escape") {
      onClose?.();
    }
  };

  return (
    <div
      className={`terminal font-mono text-[12.5px] leading-relaxed md:text-[13px] ${className}`}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <div ref={scrollRef} className="term-scroll h-full overflow-y-auto px-4 py-3">
        {lines.map((l) => (
          <div key={l.id} className={`term-${l.kind} whitespace-pre-wrap break-words`}>
            {l.kind === "cmd" && (
              <span className="select-none">
                <span className="text-[var(--mint)]">victor@os</span>
                <span className="text-zinc-500">:</span>
                <span className="text-[var(--cyan)]">~</span>
                <span className="text-zinc-500">$ </span>
              </span>
            )}
            {typeof l.content === "object" && l.content && "en" in l.content ? t(l.content, lang) : l.content}
          </div>
        ))}
        <label className="flex items-center">
          <span className="sr-only">terminal input</span>
          <span className="select-none">
            <span className="text-[var(--mint)]">victor@os</span>
            <span className="text-zinc-500">:</span>
            <span className="text-[var(--cyan)]">~</span>
            <span className="text-zinc-500">$&nbsp;</span>
          </span>
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            className="term-input min-w-0 flex-1 bg-transparent text-zinc-100 caret-[var(--mint)] outline-none"
            aria-label="terminal"
          />
        </label>
      </div>
    </div>
  );
}
