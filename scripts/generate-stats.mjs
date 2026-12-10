// Generates assets/stats.svg and assets/trophies.svg from the GitHub API.
// Runs locally (unauthenticated, limited data) or in GitHub Actions (with GH_TOKEN).
import fs from "node:fs";
import path from "node:path";

const USER = process.env.GH_USER || "master-bry";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const OUT = process.env.OUT_DIR || path.join(process.cwd(), "assets");

const C = {
  bg0: "#050a16", bg1: "#081426", bg2: "#0a1b32",
  panel: "#0b1729", panel2: "#0e1e35", line: "#1b304c",
  txt: "#eaf2ff", mute: "#93a8c6", dim: "#6e86a6",
  sky: "#22d3ee", blu: "#3b82f6", vio: "#8b5cf6",
  grn: "#34d399", amb: "#fbbf24", rose: "#fb7185",
};
const MONO = 'font-family="JetBrains Mono, SFMono-Regular, Consolas, monospace"';
const SANS = 'font-family="Space Grotesk, Inter, Segoe UI, Arial, sans-serif"';

const headers = {
  "User-Agent": "profile-stats-generator",
  Accept: "application/vnd.github+json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function rest(url) {
  const res = await fetch(url.startsWith("http") ? url : `https://api.github.com${url}`, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function graphql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json();
  if (!res.ok || json.errors) throw new Error(`GraphQL failed: ${JSON.stringify(json.errors || res.status)}`);
  return json.data;
}

async function safe(label, fn, fallback) {
  try {
    return await fn();
  } catch (err) {
    console.warn(`warn: ${label}: ${err.message}`);
    return fallback;
  }
}

async function collect() {
  const profile = await rest(`/users/${USER}`);
  const repos = [];
  for (let page = 1; page < 10; page++) {
    const batch = await rest(`/users/${USER}/repos?per_page=100&type=owner&page=${page}`);
    repos.push(...batch);
    if (batch.length < 100) break;
  }
  const own = repos.filter((r) => !r.fork);
  const stars = own.reduce((sum, r) => sum + r.stargazers_count, 0);
  const langs = {};
  for (const r of own) if (r.language) langs[r.language] = (langs[r.language] || 0) + 1;

  let commits = null, prs = null, issues = null;
  if (TOKEN) {
    const data = await safe("graphql totals", () => graphql(
      "query($u:String!){user(login:$u){pullRequests{totalCount} issues{totalCount}}}", { u: USER }), null);
    if (data) { prs = data.user.pullRequests.totalCount; issues = data.user.issues.totalCount; }
    commits = await safe("graphql commits", async () => {
      let total = 0;
      const start = new Date(profile.created_at).getUTCFullYear();
      for (let y = start; y <= new Date().getUTCFullYear(); y++) {
        const d = await graphql(
          "query($u:String!,$f:DateTime!,$t:DateTime!){user(login:$u){contributionsCollection(from:$f,to:$t){totalCommitContributions restrictedContributionsCount}}}",
          { u: USER, f: `${y}-01-01T00:00:00Z`, t: `${y}-12-31T23:59:59Z` });
        const c = d.user.contributionsCollection;
        total += c.totalCommitContributions + c.restrictedContributionsCount;
      }
      return total;
    }, null);
  }
  // Public search fallback when GraphQL data is not available
  if (prs === null) prs = await safe("search prs", async () => (await rest(`/search/issues?q=author:${USER}+type:pr&per_page=1`)).total_count, null);
  if (issues === null) issues = await safe("search issues", async () => (await rest(`/search/issues?q=author:${USER}+type:issue&per_page=1`)).total_count, null);
  if (commits === null) commits = await safe("search commits", async () => (await rest(`/search/commits?q=author:${USER}&per_page=1`)).total_count, null);

  const years = Math.max(0, Math.floor((Date.now() - new Date(profile.created_at)) / (365.25 * 24 * 3600 * 1000)));
  return { followers: profile.followers, repos: profile.public_repos, stars, commits, prs, issues, years, langs, since: new Date(profile.created_at).getUTCFullYear() };
}

const fmt = (n) => (n === null || n === undefined ? "n/a" : n >= 10000 ? `${(n / 1000).toFixed(1)}k` : String(n));
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (x, y, s, size, fill, anchor = "start", bold = false) =>
  `<text x="${x}" y="${y}" ${MONO} font-size="${size}" fill="${fill}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ""}>${esc(s)}</text>`;
const display = (x, y, s, size, fill, anchor = "start", bold = false) =>
  `<text x="${x}" y="${y}" ${SANS} font-size="${size}" fill="${fill}" text-anchor="${anchor}"${bold ? ' font-weight="700"' : ""}>${esc(s)}</text>`;

function frame(w, h, id, accent) {
  const borderDur = id === "tg" ? 24 : 22;
  const hairDur = id === "tg" ? 11 : 10.5;
  const sigDur = id === "tg" ? 16.5 : 18;
  const ambDur = id === "tg" ? 15 : 13;
  return `<defs>
    <linearGradient id="bg${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bg0}"/><stop offset="0.55" stop-color="${C.bg1}"/><stop offset="1" stop-color="${C.bg2}"/></linearGradient>
    <linearGradient id="rim${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="0.55" stop-color="${C.blu}"/><stop offset="1" stop-color="${C.vio}"/></linearGradient>
    <linearGradient id="fade${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${accent}" stop-opacity="0"/><stop offset="0.2" stop-color="${accent}" stop-opacity="0.9"/><stop offset="0.8" stop-color="${C.vio}" stop-opacity="0.9"/><stop offset="1" stop-color="${C.vio}" stop-opacity="0"/></linearGradient>
    <radialGradient id="ga${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${accent}" stop-opacity="0.17"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="gb${id}" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.vio}" stop-opacity="0.13"/><stop offset="1" stop-color="${C.vio}" stop-opacity="0"/></radialGradient>
    <pattern id="grid${id}" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="${C.sky}" stroke-opacity="0.045"/></pattern>
    <filter id="glow${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="16" fill="url(#bg${id})"/>
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="16" fill="url(#grid${id})"/>
  <ellipse cx="${w * 0.12}" cy="${h * 0.08}" rx="${w * 0.46}" ry="${h * 0.75}" fill="url(#ga${id})"><animate attributeName="opacity" values="0.62;1;0.62" dur="${ambDur}s" repeatCount="indefinite"/></ellipse>
  <ellipse cx="${w * 0.92}" cy="${h * 0.96}" rx="${w * 0.42}" ry="${h * 0.78}" fill="url(#gb${id})"><animate attributeName="opacity" values="0.62;1;0.62" dur="${ambDur}s" repeatCount="indefinite"/></ellipse>
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="16" fill="none" stroke="url(#rim${id})" stroke-width="1.4" stroke-opacity="0.7"/>
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="16" fill="none" stroke="url(#rim${id})" stroke-width="1.2" stroke-opacity="0.55" stroke-dasharray="420 150" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="0" to="-1140" dur="${borderDur}s" repeatCount="indefinite"/></rect>
  <rect x="18.75" y="1.35" width="${w - 37.5}" height="1.4" rx="0.7" fill="url(#fade${id})" opacity="0.45"><animate attributeName="opacity" values="0.18;0.62;0.18" dur="${hairDur}s" repeatCount="indefinite"/></rect>
  <rect x="14.75" y="6.75" width="15" height="1.4" rx="0.7" fill="url(#fade${id})" opacity="0.7"><animate attributeName="x" values="14.75;${w - 38.75};14.75" dur="${sigDur}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0.12;0.7;0.12" dur="${sigDur}s" repeatCount="indefinite"/></rect>
  <path d="M18 52V34a16 16 0 0 1 16-16h18M${w - 18} 52V34a16 16 0 0 0-16-16h-18M18 ${h - 52}v18a16 16 0 0 0 16 16h18M${w - 18} ${h - 52}v18a16 16 0 0 1-16 16h-18" fill="none" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.2" stroke-linecap="round"/>`;
}

function statsSvg(d) {
  const W = 900, H = 320;
  const items = [["Stars", d.stars, C.amb], ["Commits", d.commits, C.sky], ["Pull requests", d.prs, C.grn], ["Issues", d.issues, C.rose], ["Repositories", d.repos, C.vio], ["Followers", d.followers, C.grn]];
  let s = frame(W, H, "sg", C.sky);
  s += text(30, 38, `GITHUB TELEMETRY / ${USER}`, 11, C.sky);
  s += text(870, 38, "AUTO-GENERATED / DAILY", 9, C.mute, "end");
  items.forEach(([label, value, color], i) => {
    const x = 30 + (i % 3) * 285, y = 64 + Math.floor(i / 3) * 94;
    s += `<rect x="${x}" y="${y}" width="270" height="78" rx="14" fill="${C.panel}" fill-opacity="0.9" stroke="${color}" stroke-opacity="0.24"/>`;
    s += `<rect x="${x}" y="${y}" width="270" height="2" rx="1" fill="${color}" opacity="0.8"/>`;
    s += `<circle cx="${x + 20}" cy="${y + 23}" r="3" fill="${color}"><animate attributeName="opacity" values="1;0.35;1" dur="7s" repeatCount="indefinite"/></circle>`;
    s += text(x + 32, y + 27, label, 11, C.mute);
    s += display(x + 18, y + 61, fmt(value), 29, C.txt, "start", true);
    s += text(x + 252, y + 66, "0" + (i + 1), 8, C.dim, "end");
  });
  const total = Object.values(d.langs).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(d.langs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const colors = [C.sky, C.grn, C.amb, C.vio, C.mute];
  s += text(30, 262, "LANGUAGE MIX / BY REPOSITORY", 9, C.mute);
  s += text(870, 262, `${top.length} languages tracked`, 9, C.dim, "end");
  s += `<rect x="30" y="288" width="840" height="8" rx="4" fill="${C.bg0}"/>`;
  let cx = 30;
  top.forEach(([name, n], i) => {
    const wd = Math.max(4, Math.round((n / total) * 840));
    s += `<rect x="${cx}" y="288" width="${wd}" height="8" rx="4" fill="${colors[i]}"/>`;
    cx += wd;
  });
  let lx = 30;
  top.forEach(([name, n], i) => {
    s += `<circle cx="${lx + 4}" cy="276" r="3.5" fill="${colors[i]}"/>` + text(lx + 14, 280, `${name} ${Math.round((n / total) * 100)}%`, 10.5, C.txt);
    lx += 14 + (name.length + 5) * 6.6 + 20;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img"><title>GitHub stats for ${USER}</title>${s}</svg>\n`;
}

// Tier thresholds: C, B, A, S
const TIERS = [["C", C.sky], ["B", C.grn], ["A", C.amb], ["S", "#f8fafc"]];
function tier(value, th) {
  let t = -1;
  th.forEach((limit, i) => { if (value >= limit) t = i; });
  return t;
}
function trophiesSvg(d) {
  const langCount = Object.keys(d.langs).length;
  const list = [
    ["Stars", d.stars, [1, 10, 50, 200]], ["Commits", d.commits, [1, 100, 500, 2000]], ["Followers", d.followers, [1, 10, 50, 200]], ["Repositories", d.repos, [1, 10, 30, 75]],
    ["Pull requests", d.prs, [1, 10, 50, 200]], ["Issues", d.issues, [1, 10, 50, 200]], ["Languages", langCount, [1, 3, 5, 8]], ["Experience", d.years, [1, 2, 4, 7]],
  ];
  const W = 900, H = 210;
  let s = frame(W, H, "tg", C.amb);
  s += text(30, 38, `TROPHIES / ${USER}`, 11, C.amb);
  s += text(870, 38, "TIER SCALE / C · B · A · S", 9, C.mute, "end");
  list.forEach(([label, value, th], i) => {
    const x = 24 + i * 108, y = 54, v = value ?? 0, t = tier(v, th);
    const [rank, color] = t >= 0 ? TIERS[t] : ["-", C.mute];
    const next = t < 3 ? th[t + 1] : null;
    s += `<rect x="${x}" y="${y}" width="98" height="142" rx="14" fill="${C.panel}" fill-opacity="0.9" stroke="${color}" stroke-opacity="${t >= 0 ? 0.35 : 0.16}"/>`;
    s += `<rect x="${x}" y="${y}" width="98" height="2" rx="1" fill="${color}" opacity="${t >= 0 ? 0.8 : 0.25}"/>`;
    s += `<g transform="translate(${x + 49} ${y + 40})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="${t >= 0 ? 1 : 0.4}">` +
      `<path d="M-13 -18H13V-4C13 7 7 13 0 13C-7 13 -13 7 -13 -4Z"/><path d="M-13 -13H-19C-19 -4 -16 0 -11 1M13 -13H19C19 -4 16 0 11 1"/><path d="M0 13V21M-8 22H8"/></g>`;
    s += display(x + 49, y + 86, rank, 18, color, "middle", true);
    s += display(x + 49, y + 108, fmt(value), 15, C.txt, "middle", true);
    s += text(x + 49, y + 126, label, 9.5, C.mute, "middle");
    if (next) s += text(x + 49, y + 140, `next ${next}`, 8, C.dim, "middle");
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img"><title>GitHub trophies for ${USER}</title>${s}</svg>\n`;
}

// --sample renders fake numbers for layout checks; --empty renders an "n/a" placeholder
const sample = { followers: 42, repos: 31, stars: 57, commits: 1240, prs: 38, issues: 12, years: 3, langs: { Python: 9, JavaScript: 7, Java: 5, Dart: 4, Kotlin: 3 }, since: 2023 };
const empty = { followers: null, repos: null, stars: null, commits: null, prs: null, issues: null, years: 0, langs: {}, since: 0 };
const data = process.argv.includes("--sample") ? sample : process.argv.includes("--empty") ? empty : await collect();
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "stats.svg"), statsSvg(data));
fs.writeFileSync(path.join(OUT, "trophies.svg"), trophiesSvg(data));
console.log("Generated assets/stats.svg and assets/trophies.svg", { ...data, langs: Object.keys(data.langs).length });
