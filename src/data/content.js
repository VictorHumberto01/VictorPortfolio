// Single source of truth for every piece of copy on the home page.
// Each entry is bilingual: { en, pt }. Components pick with `t(value, lang)`.

export const t = (value, lang) =>
  value && typeof value === "object" && "en" in value ? value[lang] : value;

export const LINKS = {
  email: "victor.humberto.dev@gmail.com",
  github: "https://github.com/VictorHumberto01",
  linkedin: "https://www.linkedin.com/in/victor-gonçalves-98708a349/",
};

export const SECTIONS = [
  { id: "home", label: { en: "home", pt: "início" } },
  { id: "about", label: { en: "about", pt: "sobre" } },
  { id: "stack", label: { en: "stack", pt: "stack" } },
  { id: "journey", label: { en: "journey", pt: "jornada" } },
  { id: "projects", label: { en: "projects", pt: "projetos" } },
  { id: "contact", label: { en: "contact", pt: "contato" } },
];

export const HERO = {
  kicker: {
    en: "Full-stack & mobile developer · Swift, SwiftUI and Kotlin Multiplatform at dti digital",
    pt: "Desenvolvedor full-stack & mobile · Swift, SwiftUI e Kotlin Multiplatform na dti digital",
  },
  phrases: {
    en: [
      "ideas into software.",
      "coffee into commits.",
      "chaos into architecture.",
      "bugs into features.",
      "concepts into products.",
    ],
    pt: [
      "ideias em software.",
      "café em commits.",
      "caos em arquitetura.",
      "bugs em features.",
      "conceitos em produtos.",
    ],
  },
  prefix: { en: "I compile", pt: "Eu compilo" },
  cta: { en: "Explore", pt: "Explorar" },
  tags: [
    { en: "Computer Science · IFMG", pt: "Ciência da Computação · IFMG" },
    { en: "Belo Horizonte, BR", pt: "Belo Horizonte, BR" },
  ],
};

export const ABOUT = {
  title: { en: "The human behind the commits", pt: "O humano por trás dos commits" },
  paragraphs: {
    en: [
      "Born in **Sete Lagoas, Brazil**, I started programming at **15**. What began as curiosity with a **Discord bot** soon became a deep passion for **software development**.",
      "Along the way I explored **Data Science**, **Algorithms** and **Machine Learning**, which pulled me into **Data Structures** and core **Computer Science**.",
      "While studying, I co-founded **Quantium Labs** with three friends — a development company shipping **innovative products and experiences** with **React**, **Next.js**, **Vite** and **TypeScript**. I'm no longer active day to day, but I remain a **code maintainer**.",
      "Today I'm a developer at **dti digital**, building native iOS apps with **Swift** and **SwiftUI** and cross-platform apps with **Kotlin Multiplatform** for **international clients**. I also study **Computer Science at IFMG**, where I led a team of **8 developers** as tech lead on a university extension project, and I take on **freelance full-stack work** — from payment integrations to gamified platforms, with **Python**, **Django** and production **Linux servers**.",
      "I like building **intuitive, efficient solutions** with real impact. Every project is a chance to **learn, innovate** and push what's possible.",
    ],
    pt: [
      "Nascido em **Sete Lagoas, Brasil**, comecei a programar aos **15** anos. O que começou como curiosidade com um **bot do Discord** virou uma paixão profunda por **desenvolvimento de software**.",
      "No caminho explorei **Ciência de Dados**, **Algoritmos** e **Machine Learning**, o que me levou a mergulhar em **Estruturas de Dados** e nos fundamentos da **Ciência da Computação**.",
      "Durante os estudos, co-fundei a **Quantium Labs** com três amigos — uma empresa de desenvolvimento entregando **produtos e experiências inovadoras** com **React**, **Next.js**, **Vite** e **TypeScript**. Não atuo mais no dia a dia, mas continuo como **mantenedor de código**.",
      "Hoje sou desenvolvedor na **dti digital**, construindo apps nativos para iOS com **Swift** e **SwiftUI** e apps multiplataforma com **Kotlin Multiplatform** para **clientes internacionais**. Também estudo **Ciência da Computação no IFMG**, onde liderei uma equipe de **8 desenvolvedores** como líder técnico em um projeto de extensão, e atuo como **freelancer full-stack** — de integrações de pagamento a plataformas gamificadas, com **Python**, **Django** e servidores **Linux** em produção.",
      "Gosto de construir **soluções intuitivas e eficientes** com impacto real. Cada projeto é uma chance de **aprender, inovar** e expandir o possível.",
    ],
  },
  facts: [
    { key: "location", value: { en: "Belo Horizonte, BR", pt: "Belo Horizonte, BR" } },
    { key: "coords", value: { en: "19.92°S 43.94°W", pt: "19.92°S 43.94°W" } },
    { key: "education", value: { en: "CS @ IFMG", pt: "CC @ IFMG" } },
    { key: "languages", value: { en: "PT (native) · EN (C1)", pt: "PT (nativo) · EN (C1)" } },
    { key: "timezone", value: { en: "UTC-3 · flexible", pt: "UTC-3 · flexível" } },
    { key: "uptime", value: { en: "coding since 2021", pt: "programando desde 2021" } },
  ],
  competencies: [
    {
      title: { en: "Full Stack", pt: "Full Stack" },
      desc: {
        en: "Modern web from database to pixel — React, Node.js, Python.",
        pt: "Web moderna do banco ao pixel — React, Node.js, Python.",
      },
    },
    {
      title: { en: "Mobile", pt: "Mobile" },
      desc: {
        en: "Native iOS with Swift & SwiftUI, cross-platform with Kotlin Multiplatform — for international clients.",
        pt: "iOS nativo com Swift & SwiftUI, multiplataforma com Kotlin Multiplatform — para clientes internacionais.",
      },
    },
    {
      title: { en: "Continuous Learner", pt: "Aprendizado Contínuo" },
      desc: {
        en: "Always poking at new tech and better practices.",
        pt: "Sempre explorando novas tecnologias e boas práticas.",
      },
    },
  ],
};

export const STACK = [
  {
    name: "mobile",
    items: ["Swift", "SwiftUI", "Kotlin Multiplatform", "Kotlin"],
  },
  {
    name: "frontend",
    items: ["React", "Next.js", "TypeScript", "Tailwind CSS", "HTML5/CSS3", "JavaScript"],
  },
  {
    name: "backend",
    items: ["Python", "Django", "Fastify", "Express", "Spring Boot", "Go"],
  },
  {
    name: "data",
    items: ["PostgreSQL", "PostGIS", "Redis", "MySQL", "MongoDB", "SQLite", "CouchDB", "Celery", "BullMQ"],
  },
  {
    name: "devops",
    items: ["Docker", "Git", "Linux", "Nginx", "Cloudflare", "CI/CD", "Jest"],
  },
];

export const JOURNEY = {
  title: { en: "From a Discord bot to production apps", pt: "De um bot do Discord a apps em produção" },
  items: [
    {
      year: "2026",
      now: true,
      title: { en: "Mobile Developer at dti digital", pt: "Desenvolvedor Mobile na dti digital" },
      where: "dti digital",
      desc: {
        en: "Building native iOS apps with Swift and SwiftUI and cross-platform apps with Kotlin Multiplatform for international clients.",
        pt: "Construindo apps nativos para iOS com Swift e SwiftUI e apps multiplataforma com Kotlin Multiplatform para clientes internacionais.",
      },
      skills: ["Swift", "SwiftUI", "Kotlin Multiplatform", "iOS"],
    },
    {
      year: "2025",
      title: { en: "Troco na Troca — university project", pt: "Troco na Troca — projeto da faculdade" },
      where: { en: "IFMG extension project · tech lead", pt: "Projeto de extensão IFMG · líder técnico" },
      desc: {
        en: "Led an 8-person student team on this extension project: sprints and delegation across the Next.js front-end and the back-end. Designed the backend with Python, Django, PostgreSQL, Celery and Resend, containerized with Docker for production.",
        pt: "Liderei uma equipe de 8 estudantes neste projeto de extensão: sprints e delegação entre o front-end Next.js e o back-end. Defini o backend com Python, Django, PostgreSQL, Celery e Resend, conteinerizado com Docker para produção.",
      },
      skills: ["Python", "Django", "PostgreSQL", "Celery", "Docker", "Leadership"],
    },
    {
      year: "2025",
      month: { en: "Apr", pt: "Abr" },
      title: { en: "Computer Science student", pt: "Estudante de Ciência da Computação" },
      where: "Instituto Federal de Minas Gerais",
      desc: {
        en: "Started my CS degree at IFMG, living in Belo Horizonte, digging into fundamental and advanced computing concepts.",
        pt: "Iniciei a graduação em Ciência da Computação no IFMG, morando em Belo Horizonte, aprofundando conceitos fundamentais e avançados.",
      },
      skills: ["Data Structures", "Algorithms", "OS", "Computer Architecture"],
    },
    {
      year: "2025",
      month: { en: "Mar", pt: "Mar" },
      title: { en: "Backend, OOP & good practices", pt: "Backend, POO e boas práticas" },
      where: { en: "Self-taught", pt: "Autodidata" },
      desc: {
        en: "Java with a focus on clean architecture, design patterns and scalable backend systems.",
        pt: "Java com foco em arquitetura limpa, padrões de projeto e sistemas backend escaláveis.",
      },
      skills: ["Java", "OOP", "Clean Architecture", "Design Patterns"],
    },
    {
      year: "2025",
      month: { en: "Jan", pt: "Jan" },
      title: { en: "Back to the fundamentals", pt: "De volta aos fundamentos" },
      where: { en: "Self-taught", pt: "Autodidata" },
      desc: {
        en: "Prepared for university with C and C++: algorithms, data structures and systems-level programming.",
        pt: "Preparação para a faculdade com C e C++: algoritmos, estruturas de dados e programação de sistemas.",
      },
      skills: ["C", "C++", "Algorithms"],
    },
    {
      year: "2024",
      title: { en: "Freelance Full-Stack Developer", pt: "Desenvolvedor Full-Stack Freelancer" },
      where: { en: "Self-employed", pt: "Autônomo" },
      desc: {
        en: "A franchise management system, a recurring-payments platform on Cielo with Redis and BullMQ, and a geolocation game with PostGIS and Mapbox — plus continuous deployment and production Linux administration.",
        pt: "Um sistema de gestão para franquias, uma plataforma de pagamentos recorrentes na Cielo com Redis e BullMQ e um jogo de geolocalização com PostGIS e Mapbox — além de deploy contínuo e administração de servidores Linux.",
      },
      skills: ["Next.js", "Fastify", "PostgreSQL", "Redis", "BullMQ", "PostGIS"],
    },
    {
      year: "2023",
      title: { en: "Into the web", pt: "Entrando na web" },
      where: { en: "Self-taught", pt: "Autodidata" },
      desc: {
        en: "Moved to web development and modern frameworks, building practical applications.",
        pt: "Migrei para desenvolvimento web e frameworks modernos, construindo aplicações práticas.",
      },
      skills: ["JavaScript", "React", "Tailwind", "TypeScript", "Express"],
    },
    {
      year: "2022",
      title: { en: "Data science explorer", pt: "Explorador de ciência de dados" },
      where: { en: "Self-taught", pt: "Autodidata" },
      desc: {
        en: "Machine learning and deep learning frameworks; built and trained my first neural networks.",
        pt: "Frameworks de machine learning e deep learning; construí e treinei minhas primeiras redes neurais.",
      },
      skills: ["TensorFlow", "PyTorch", "NumPy"],
    },
    {
      year: "2021",
      first: true,
      title: { en: "Hello, world", pt: "Olá, mundo" },
      where: { en: "First projects", pt: "Primeiros projetos" },
      desc: {
        en: "Started at 15 with a Discord bot that played YouTube music — the project that hooked me on development.",
        pt: "Comecei aos 15 com um bot do Discord que tocava músicas do YouTube — o projeto que me fisgou.",
      },
      skills: ["Python", "Discord bots"],
    },
  ],
};

export const PROJECT_CATEGORIES = {
  client: { label: { en: "client", pt: "cliente" }, color: "#7CFFB2" },
  academic: { label: { en: "academic", pt: "acadêmico" }, color: "#FFC857" },
  personal: { label: { en: "personal", pt: "pessoal" }, color: "#5CE1FF" },
  opensource: { label: { en: "open source", pt: "open source" }, color: "#C792EA" },
};

export const PROJECTS = [
  {
    slug: "enigma",
    title: "Enigma",
    category: "client",
    confidential: true,
    stack: ["Next.js", "Fastify", "PostgreSQL"],
    desc: {
      en: "A corporate management system for franchise networks. Architected the corporate university, support-ticket and permissions modules.",
      pt: "Um sistema de gestão corporativa para redes de franquias. Arquitetei os módulos de universidade corporativa, chamados e permissões.",
    },
  },
  {
    slug: "abbrt",
    title: "ABBRT",
    category: "client",
    stack: ["TypeScript", "Redis", "BullMQ", "Cielo"],
    desc: {
      en: "A recurring-payments platform integrated with Cielo. Background queues on Redis + BullMQ keep transactions resilient under load.",
      pt: "Uma plataforma de pagamentos recorrentes integrada à Cielo. Filas em background com Redis + BullMQ garantem resiliência sob carga.",
    },
    banner: "/images/opt/abbrt.webp",
    url: "https://www.abbrt.org/",
  },
  {
    slug: "troco",
    title: "Troco na Troca",
    category: "academic",
    stack: ["Python", "Django", "PostgreSQL", "Celery", "Docker", "Next.js"],
    desc: {
      en: "IFMG extension project where I led an 8-person student team. Designed the Django/PostgreSQL/Celery backend and containerized the stack for production.",
      pt: "Projeto de extensão do IFMG onde liderei uma equipe de 8 estudantes. Defini o backend Django/PostgreSQL/Celery e conteinerizei o ecossistema para produção.",
    },
    banner: "/images/opt/troco.webp",
    url: "https://troconatroca.com.br",
  },
  {
    slug: "clab",
    title: "CLab",
    badge: { en: "in development", pt: "em desenvolvimento" },
    category: "personal",
    stack: ["Electron", "React", "Go", "Python", "PostgreSQL"],
    desc: {
      en: "A secure C learning platform for beginners: remote sandboxed compilation, AI feedback via LLaMA/Ollama, and classroom management on the way.",
      pt: "Uma plataforma segura de aprendizado de C para iniciantes: compilação remota isolada, feedback por IA via LLaMA/Ollama e gestão de turmas a caminho.",
    },
    banner: "/images/opt/clab.webp",
    url: "https://github.com/VictorHumberto01/CLab_Client.git",
  },
  {
    slug: "ceus",
    title: "Céus",
    category: "client",
    stack: ["React", "Next.js", "TypeScript", "Express", "MySQL"],
    desc: {
      en: "A location-based game built under Quantium Labs: a story system that stores messages and a map that guides players to them.",
      pt: "Um jogo baseado em localização feito pela Quantium Labs: um sistema de histórias que guarda mensagens e um mapa que guia o jogador até elas.",
    },
    banner: "/images/opt/ceus.webp",
    url: "https://ceusgame.com",
  },
  {
    slug: "gustavo",
    title: "Gustavo's Portfolio",
    category: "client",
    stack: ["Next.js", "React", "Tailwind CSS"],
    desc: {
      en: "A law-school themed portfolio with a clean, professional design to showcase achievements.",
      pt: "Um portfólio com tema de direito, design limpo e profissional para mostrar conquistas.",
    },
    banner: "/images/opt/gustavo.webp",
    url: "https://gustavoportfolio-lac.vercel.app",
  },
  {
    slug: "aline",
    title: "Aline Nery",
    category: "client",
    stack: ["React", "JavaScript", "SQLite"],
    desc: {
      en: "Portfolio and event-ticketing system for an executive coach, with a full admin dashboard for events and tickets.",
      pt: "Portfólio e sistema de venda de ingressos para uma coach executiva, com painel administrativo completo.",
    },
    banner: "/images/opt/aline.webp",
    url: "https://alinenery.com.br",
  },
  {
    slug: "llamabridge",
    title: "LlamaBridge",
    category: "opensource",
    stack: ["Python", "Flask", "Swift"],
    desc: {
      en: "Self-host your own Llama: an Ollama-backed server plus a native macOS client in Swift talking over the local network.",
      pt: "Hospede seu próprio Llama: um servidor com Ollama e um cliente nativo para macOS em Swift conversando pela rede local.",
    },
    banner: "/images/opt/llama.webp",
    url: "https://github.com/VictorHumberto01/LlamaBridge",
  },
  {
    slug: "tubetinho",
    title: "Music Discord Bot",
    category: "opensource",
    stack: ["Python", "Pycord"],
    desc: {
      en: "My first project: YouTube music on Discord with queue, loop, playlists and slash commands. An experiment that started it all.",
      pt: "Meu primeiro projeto: música do YouTube no Discord com fila, loop, playlists e comandos slash. O experimento que começou tudo.",
    },
    banner: "/images/opt/music.webp",
    url: "https://github.com/VictorHumberto01/Tubetinho",
  },
];

// Time machine: every archived version of this site.
export const VERSIONS = [
  {
    version: "v4.0",
    date: { en: "Dec 2026", pt: "Dez 2026" },
    year: 2026,
    path: "/",
    features: {
      en: "three.js world, parallax, WebGL scenes per section and a few hidden secrets",
      pt: "Mundo em three.js, parallax, cenas WebGL por seção e alguns segredos escondidos",
    },
  },
  {
    version: "v3.0",
    date: { en: "2025 – 2026", pt: "2025 – 2026" },
    year: 2025.5,
    path: "/v3",
    features: {
      en: "Snap-scrolling sections, custom cursor, project filters and the first time machine",
      pt: "Seções com snap scroll, cursor customizado, filtros de projetos e a primeira máquina do tempo",
    },
  },
  {
    version: "v2.0",
    date: { en: "Feb 2025", pt: "Fev 2025" },
    year: 2025.1,
    path: "/v2",
    features: {
      en: "More polished sections, loading screen and a new hero decoration",
      pt: "Seções mais polidas, tela de carregamento e nova decoração no hero",
    },
  },
  {
    version: "v1.0",
    date: { en: "Jan 2025", pt: "Jan 2025" },
    year: 2025.0,
    path: "/v1",
    features: {
      en: "The very first portfolio: hero, skills and projects",
      pt: "O primeiro portfólio: hero, habilidades e projetos",
    },
  },
];

export const UI = {
  confidential: { en: "Under NDA", pt: "Sob NDA" },
  open: { en: "open", pt: "abrir" },
  all: { en: "all", pt: "todos" },
  projects: { en: "projects", pt: "projetos" },
  contactTitle: { en: "Let's build something", pt: "Bora construir algo" },
  contactSub: {
    en: "Open to freelance, collaborations and good conversations. My inbox is always open.",
    pt: "Aberto a freelas, colaborações e boas conversas. Minha caixa de entrada está sempre aberta.",
  },
  footer: {
    en: "Built with Next.js, three.js and too much coffee.",
    pt: "Feito com Next.js, three.js e café demais.",
  },
  timeMachine: { en: "Time machine", pt: "Máquina do tempo" },
  clickToTravel: { en: "Pick a version to travel to", pt: "Escolha uma versão para viajar" },
  current: { en: "you are here", pt: "você está aqui" },
  timeTravel: { en: "Time travel initiated", pt: "Viagem no tempo iniciada" },
  travelingTo: { en: "Traveling to", pt: "Viajando para" },
  easterEgg: { en: "psst — there's a hidden terminal. press `", pt: "psst — tem um terminal escondido. aperte `" },
  konami: {
    en: "↑↑↓↓←→←→BA — hyperdrive engaged",
    pt: "↑↑↓↓←→←→BA — hiperpropulsão ativada",
  },
};

// Tiny deterministic hash → fake 7-char git SHA.
export const sha = (str) => {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
};
