// Prefix a /public path with the deploy's basePath. GitHub Pages serves the
// site under /VictorPortfolio (configure-pages injects basePath at build
// time), and Next only adds it to its own links and scripts, not to plain
// strings like an <img src>. Next inlines this env var from config.basePath.
const BASE = process.env.__NEXT_ROUTER_BASEPATH || "";

export const asset = (path) => (path.startsWith("/") ? BASE + path : path);
