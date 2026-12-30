// Extracts data and prose from seed/magic-mapping.html into data/*.json and content/*.html.
// No network. Usage: node scripts/extract-seed.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "seed/magic-mapping.html"), "utf8");
const out = (p, s) => { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), s); };
const json = (p, o) => out(p, JSON.stringify(o, null, 2) + "\n");

/* ---------- script chunks ---------- */
const slice = (from, to) => {
  const a = html.indexOf(from);
  const b = html.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`Cannot find script chunk ${from} .. ${to}`);
  return html.slice(a, b);
};
const run = (code) => { const ctx = vm.createContext({}); vm.runInContext(code, ctx); return ctx; };

const core = run(slice("var AXES = [", "var state = {"));
const works = run(slice("var WORKS = [", "function compareWork") + "\nvar RULE_KEYS = " + JSON.stringify(["where","supply","access","pop","visibility","takeable","scale","reach","branches","cost","awaken","spread"]) + ";");
const dom = run(slice("var DOMS = [", "var DEFAULTS"));

const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&ndash;/g, "\u2013").replace(/&mdash;/g, "\u2014").replace(/&rsquo;/g, "\u2019").replace(/&ldquo;/g, "\u201c").replace(/&rdquo;/g, "\u201d").replace(/&amp;/g, "&").replace(/&middot;/g, "\u00b7").replace(/\s+/g, " ").trim();

/* ---------- sections of prose ---------- */
const sections = {};
for (const m of html.matchAll(/<section[^>]*\bid="(\w+)"[^>]*>([\s\S]*?)<\/section>/g)) sections[m[1]] = m[2];

/* rule table: effect text per rule */
const effects = {};
for (const row of sections.rules.matchAll(/<tr><td>([^<]*)<\/td><td><strong>([^<]+)<\/strong><\/td><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g)) {
  effects[row[2].trim()] = strip(row[4]);
}

const GROUP_LABEL = Object.fromEntries(core.GROUPS);
json("data/rules.json", {
  groups: core.GROUPS.map(([id, label]) => ({ id, label })),
  rules: core.AXES.map((a) => ({
    key: a.key, group: a.group, groupLabel: GROUP_LABEL[a.group], label: a.label, sub: a.sub,
    effect: effects[a.label] || "",
    options: a.options.map(([value, label, description]) => ({ value, label, description })),
  })),
});

const bendNotes = {
  priceBend: { title: "The price surfaces", desc: "Using magic has been costing people something. Someone finally connects the pattern." },
};
json("data/turning-points.json", {
  bends: Object.entries(core.BENDS).map(([key, b]) => ({
    key, label: b.label, options: b.options.map(([value, label, description]) => ({ value, label, description })),
  })),
  timing: [
    "Price turns in Scramble if power leaks out or access is everyone, otherwise in Sorting. It does not apply when Cost is free.",
    "Ethic turns in Scramble if power leaks out or scale is world-breaking, otherwise in Sorting.",
    "Belief is always tested in Sorting. It starts Feared if power leaks out or casters are marked, otherwise Underestimated.",
  ],
});

const tableAfter = (id, h) => sections[id];
json("data/stages.json", { stages: [
  { id: "arrival", name: "Arrival", question: "How magic first shows up" },
  { id: "scramble", name: "Scramble", question: "Who moves first" },
  { id: "sorting", name: "Sorting", question: "Who rises" },
  { id: "settlement", name: "Settlement", question: "What order forms" },
  { id: "stability", name: "Stability", question: "What holds, and what could break it" },
] });

json("data/arrivals.json", { order: core.ONSET_ORDER, arrivals: core.ONSET_ORDER.map((id) => ({ id, ...core.ONSETS[id] })) });
json("data/responses.json", {
  groups: core.RESP_GROUPS.map(([label, ids]) => ({ label, ids })),
  responses: Object.entries(core.RESP).map(([id, r]) => ({ id, ...r })),
});

const media = {
  "Harry Potter": "Novels and films", "The Infinity Stones (Marvel films)": "Films", "Avatar: The Last Airbender": "Animated series",
  "X-Men": "Comics and films", "My Hero Academia": "Manga and anime", "Mistborn": "Novels", "Star Wars (the Force)": "Films and series",
  "Fullmetal Alchemist": "Manga and anime", "Doctor Strange (Marvel mystic arts)": "Comics and films", "Naruto": "Manga and anime",
  "The Lord of the Rings": "Novels and films", "The Wheel of Time": "Novels", "The Kingkiller Chronicle": "Novels", "The Magicians": "Novels and series",
  "Percy Jackson": "Novels and series", "Death Note": "Manga and anime", "The Stormlight Archive": "Novels", "Encanto": "Animated film",
  "Shadow and Bone (the Grishaverse)": "Novels and series", "Heroes": "Television series", "Jujutsu Kaisen": "Manga and anime", "Frozen": "Animated films",
};
const slug = (s) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
json("data/narratives.json", {
  disclaimer: "Placements are the site owner\u2019s reading, not fact. Titles belong to their owners and this site is unaffiliated. Summaries are short and in our own words.",
  stories: works.WORKS.map((w) => ({ id: slug(w.n), title: w.n, medium: media[w.n] || "", outcome: w.o, rules: w.r, notes: "" })),
});

// data/domains.json and the laws-* and choices-* fragments are maintained apart from the prototype: see docs/DECISIONS.md.

/* ---------- prose into content/ ---------- */
const clean = (s) => s
  .replace(/<h2[\s\S]*?<\/h2>/, "")
  .replace(/<p class="section-intro">[\s\S]*?<\/p>/, (m) => m)  // keep intro
  .trim();
const body = (id) => clean(sections[id]);
const frag = (name, s) => out(`content/${name}.html`, s.trim() + "\n");

const intro = (id) => (sections[id].match(/<p class="section-intro">([\s\S]*?)<\/p>/) || [])[1] || "";
const withoutIntro = (s) => s.replace(/<p class="section-intro">[\s\S]*?<\/p>/, "").trim();

frag("restrictions", withoutIntro(body("restrictions")));
frag("rules-table", withoutIntro(body("rules")));
frag("turning", withoutIntro(body("turning")));
{
  const st = withoutIntro(body("stages")).split(/(?=<h3 class="sub")/);
  const find = (re) => { const p = st.find((x) => re.test(x)); if (!p) throw new Error("stages part missing " + re); return p.trim(); };
  frag("stages-overview", st[0]);
  frag("stages-arrival", find(/How it starts/));
  frag("stages-rises", find(/Who rises/));
  frag("stages-faults", find(/Fault lines in stability/));
}
frag("responses", withoutIntro(body("responses")));

console.log("extracted: rules", core.AXES.length, "responses", Object.keys(core.RESP).length, "arrivals", core.ONSET_ORDER.length, "stories", works.WORKS.length);
