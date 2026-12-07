import {
  SiDjango,
  SiFastify,
  SiSpringboot,
  SiRedis,
  SiCelery,
  SiApachecouchdb,
  SiResend,
  SiNginx,
  SiCloudflare,
  SiLinux,
  SiMercadopago,
  SiKotlin,
} from "react-icons/si";

// Central registry of tech-stack icons used across ProjectsSection and
// SkillsSection. Add a new project's/skill's stack by referencing these
// names. Values can be either an image URL (custom icon set) or a
// react-icons component (used to fill gaps the custom set doesn't cover).
// Techs with no matching icon (e.g. PostGIS, BullMQ, Cielo) simply render
// as text-only badges — no entry needed here for those.
export const TECH_ICONS = {
  "Next.js": "/icons/next.svg",
  "React": "/icons/react.svg",
  "Tailwind CSS": "/icons/tailwind.svg",
  "JavaScript": "/icons/javascript.svg",
  "TypeScript": "/icons/typescript.svg",
  "HTML5/CSS3": "/icons/html-css.svg",
  "SQLite": "/icons/sqlite.svg",
  "MySQL": "/icons/mysql.svg",
  "MongoDB": "/icons/mongodb.svg",
  "PostgreSQL": "/icons/postgresql.svg",
  "Express": "/icons/express.svg",
  "Python": "/icons/python.svg",
  "Flask": "/icons/flask.svg",
  "Swift": "/icons/swift.svg",
  "Pycord": "/icons/python.svg",
  "Go": "/icons/go.svg",
  "Electron": "/icons/electron.svg",
  "Docker": "/icons/docker.svg",
  "Git": "/icons/git.svg",
  "CI/CD": "/icons/cicd.svg",
  "Jest": "/icons/jest.svg",
  "Django": SiDjango,
  "Fastify": SiFastify,
  "Spring Boot": SiSpringboot,
  "Redis": SiRedis,
  "Celery": SiCelery,
  "CouchDB": SiApachecouchdb,
  "Resend": SiResend,
  "Nginx": SiNginx,
  "Cloudflare": SiCloudflare,
  "Linux": SiLinux,
  "Mercado Pago": SiMercadopago,
  "Kotlin": SiKotlin,
  "Kotlin Multiplatform": SiKotlin,
  "SwiftUI": "/icons/swift.svg",
};
