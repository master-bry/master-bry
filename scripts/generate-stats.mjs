// Generates assets/stats.svg and assets/trophies.svg from the GitHub API.
// Runs locally (unauthenticated, limited data) or in GitHub Actions (with GH_TOKEN).
import fs from "node:fs";
import path from "node:path";

const USER = process.env.GH_USER || "master-bry";
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || "";
const OUT = process.env.OUT_DIR || path.join(process.cwd(), "assets");

const C = { bg: "#0f172a", panel: "#111c33", line: "#1e293b", txt: "#e2e8f0", mute: "#94a3b8", sky: "#0ea5e9", grn: "#22c55e", amb: "#f59e0b" };
const MONO = 'font-family="JetBrains Mono, Consolas, monospace"';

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

function frame(w, h, id, accent) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${C.grn}"/></linearGradient>` +
    `<pattern id="grid${id}" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="${C.sky}" stroke-opacity="0.05"/></pattern></defs>` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="${C.panel}"/><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="url(#grid${id})"/>` +
    `<rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="14" fill="none" stroke="url(#${id})" stroke-opacity="0.75" stroke-width="1.8" stroke-dasharray="420 120" stroke-linecap="round"><animate attributeName="stroke-dashoffset" from="0" to="-540" dur="22s" repeatCount="indefinite"/></rect>`;
}

function statsSvg(d) {
  const W = 900, H = 320;
  const items = [["Stars", d.stars, C.amb], ["Commits", d.commits, C.sky], ["Pull requests", d.prs, C.grn], ["Issues", d.issues, C.amb], ["Repositories", d.repos, C.sky], ["Followers", d.followers, C.grn]];
  let s = frame(W, H, "sg", C.sky) + text(30, 40, `GITHUB STATS / ${USER}`, 13, C.mute);
  items.forEach(([label, value, color], i) => {
    const x = 30 + (i % 3) * 285, y = 66 + Math.floor(i / 3) * 92;
    s += `<rect x="${x}" y="${y}" width="270" height="76" rx="10" fill="${C.bg}" stroke="${color}" stroke-opacity="0.5"/>` + text(x + 18, y + 30, label, 12, C.mute) + text(x + 18, y + 58, fmt(value), 26, C.txt, "start", true);
  });
  const total = Object.values(d.langs).reduce((a, b) => a + b, 0) || 1;
  const top = Object.entries(d.langs).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const colors = [C.sky, C.grn, C.amb, "#818cf8", C.mute];
  s += text(860, 40, "top languages by repository", 12, C.mute, "end");
  let barX = 840 - 0;
  s += `<rect x="30" y="${H - 28}" width="840" height="8" rx="4" fill="${C.bg}"/>`;
  let cx = 30;
  top.forEach(([name, n], i) => {
    const wd = Math.max(4, Math.round((n / total) * 840));
    s += `<rect x="${cx}" y="${H - 28}" width="${wd}" height="8" rx="4" fill="${colors[i]}"/>`;
    cx += wd;
  });
  let lx = 30;
  top.forEach(([name, n], i) => {
    s += `<circle cx="${lx + 5}" cy="${H - 46}" r="4" fill="${colors[i]}"/>` + text(lx + 16, H - 42, `${name} ${Math.round((n / total) * 100)}%`, 12, C.txt);
    lx += 16 + (name.length + 5) * 7.6 + 18;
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
  let s = frame(W, H, "tg", C.amb) + text(30, 38, `TROPHIES / ${USER}`, 13, C.mute);
  list.forEach(([label, value, th], i) => {
    const x = 24 + i * 108, y = 54, v = value ?? 0, t = tier(v, th);
    const [rank, color] = t >= 0 ? TIERS[t] : ["-", C.mute];
    const next = t < 3 ? th[t + 1] : null;
    s += `<rect x="${x}" y="${y}" width="98" height="140" rx="10" fill="${C.bg}" stroke="${color}" stroke-opacity="${t >= 0 ? 0.6 : 0.25}"/>`;
    s += `<g transform="translate(${x + 49} ${y + 42})" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity="${t >= 0 ? 1 : 0.45}">` +
      `<path d="M-13 -18H13V-4C13 7 7 13 0 13C-7 13 -13 7 -13 -4Z"/><path d="M-13 -13H-19C-19 -4 -16 0 -11 1M13 -13H19C19 -4 16 0 11 1"/><path d="M0 13V21M-8 22H8"/></g>`;
    s += text(x + 49, y + 82, rank, 16, color, "middle", true) + text(x + 49, y + 104, fmt(value), 15, C.txt, "middle", true) + text(x + 49, y + 122, label, 10, C.mute, "middle");
    if (next) s += text(x + 49, y + 135, `next ${next}`, 9, C.mute, "middle");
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
