// Small DOM helpers shared by every page. No external requests; data loads from relative URLs.
import { LocalStore } from "./storage.js";

export const root = () => document.body.dataset.root || "./";
export const url = (p) => root() + p;

export function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "html") el.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat()) {
    if (kid === null || kid === undefined || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
export const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const $ = (sel, el = document) => el.querySelector(sel);
export const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); return el; };

let dataPromise;
export function loadData() {
  if (!dataPromise) {
    const names = { rules: "rules", turning: "turning-points", stages: "stages", arrivals: "arrivals", responses: "responses", narratives: "narratives", characters: "characters", domains: "domains" };
    dataPromise = Promise.all(Object.entries(names).map(async ([k, f]) => {
      const r = await fetch(url(`data/${f}.json`));
      if (!r.ok) throw new Error(`Could not load data/${f}.json (${r.status}).`);
      return [k, await r.json()];
    })).then(Object.fromEntries);
  }
  return dataPromise;
}
export async function fragment(name) {
  const r = await fetch(url(`content/${name}.html`));
  if (!r.ok) throw new Error(`Could not load content/${name}.html (${r.status}).`);
  return r.text();
}
export async function fillFragments(scope = document) {
  await Promise.all([...scope.querySelectorAll("[data-fragment]")].map(async (el) => { el.innerHTML = await fragment(el.dataset.fragment); }));
  // The browser looked for the #section before it was loaded
  if (/^#[\w-]+$/.test(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

let store;
export function getStore() { return store || (store = new LocalStore()); }

export function fail(err) {
  const main = document.getElementById("main") || document.body;
  const msg = location.protocol === "file:"
    ? "This site loads its data with fetch, so it must be served over http. From the repository folder run: npm run serve"
    : err.message;
  main.prepend(h("div", { class: "notice error", role: "alert" }, h("strong", {}, "Something went wrong. "), msg));
  console.error(err);
}
export function run(fn) { fn().catch(fail); }

export function notice(text, kind = "") { return h("div", { class: "notice " + kind, role: "status" }, text); }

/* ---------- theme ---------- */
export function setTheme(t) {
  if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme;
  try { t ? localStorage.setItem("mm-theme", t) : localStorage.removeItem("mm-theme"); } catch { /* storage blocked: theme lasts for this visit */ }
}
export function currentTheme() {
  return document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
}

/* ---------- keep or suspend reality ---------- */
export const realityMode = () => (document.documentElement.dataset.reality === "suspend" ? "suspend" : "keep");
export function setReality(mode) {
  if (mode === "suspend") document.documentElement.dataset.reality = "suspend"; else delete document.documentElement.dataset.reality;
  try { localStorage.setItem("mm-reality", mode); } catch { /* storage blocked: lasts for this page */ }
  document.dispatchEvent(new CustomEvent("mm-reality"));
}
function realityBar() {
  const text = h("span", { role: "status" });
  const make = (mode, label) => h("button", { type: "button", onclick: () => { setReality(mode); paint(); } }, label);
  const buttons = { keep: make("keep", "Keep reality"), suspend: make("suspend", "Suspend reality") };
  function paint() {
    const now = realityMode();
    for (const [m, b] of Object.entries(buttons)) b.setAttribute("aria-pressed", String(m === now));
    text.textContent = now === "keep" ? "Numbers and limits follow known physics." : "Magic can go past known physics.";
  }
  paint();
  return h("div", { class: "reality-bar" }, h("div", { class: "seg", role: "group", "aria-label": "Physics" }, buttons.keep, buttons.suspend), text, h("a", { href: url("laws/physics.html") }, "What changes"));
}

/* ---------- layout ---------- */
export const NAV = [
  ["learn/", "Learn"], ["narratives/", "Narratives"], ["explore/", "Explore"], ["build/", "Build"], ["laws/", "Laws"], ["choices/", "Choices"],
];
export const LEARN = [
  ["learn/", "How to use the map"], ["learn/why.html", "Why restrictions make stories"], ["learn/categories.html", "Three categories of restriction"],
  ["learn/rules.html", "The twelve rules"], ["learn/turning-points.html", "Turning points"], ["learn/stages.html", "From arrival to stability"],
  ["learn/responses.html", "The nineteen responses"], ["learn/fault-lines.html", "Fault lines in stability"], ["learn/glossary.html", "Glossary"],
];
export const LAWS = [
  ["laws/", "The seven domains"], ["laws/physics.html", "Keep or suspend reality"], ["laws/skill.html", "Skill and power"], ["laws/chain.html", "The chain"], ["laws/timelines.html", "Timelines"],
  ["laws/life.html", "Life"], ["laws/matter.html", "Matter"], ["laws/energy.html", "Energy"], ["laws/space.html", "Space"], ["laws/mind.html", "Mind"],
  ["laws/time.html", "Time"], ["laws/reality.html", "Reality"], ["laws/timing.html", "Timing, focus and fatigue"], ["laws/teaching.html", "Teaching and learning"],
];
export const CHOICES = [
  ["choices/", "What a story chooses"], ["choices/variables.html", "Other variables"],
  ["choices/tendencies.html", "Tendencies and reflexes"], ["choices/uses.html", "Creative uses"], ["choices/worlds.html", "Worlds, villains and obstacles"], ["choices/tools.html", "Tools: wands, potions, items"],
  ["choices/example-world.html", "Example: the Seven Domains school"], ["choices/open-questions.html", "Open questions"],
];

export function mountLayout() {
  const page = document.body.dataset.page || "";
  const header = document.getElementById("site-header");
  if (header) {
    const toggle = h("button", { class: "ghost-btn theme-toggle", type: "button", "aria-label": "Switch between light and dark theme" }, "");
    const paint = () => { toggle.textContent = currentTheme() === "dark" ? "Light theme" : "Dark theme"; };
    toggle.addEventListener("click", () => { setTheme(currentTheme() === "dark" ? "light" : "dark"); paint(); });
    paint();
    header.className = "site-head";
    header.append(
      h("a", { class: "brand", href: url("") }, "Magic Mapping"),
      h("nav", { "aria-label": "Main" }, NAV.map(([href, label]) => h("a", { href: url(href), "aria-current": page === href.replace("/", "") ? "page" : null }, label))),
      toggle,
    );
  }
  if (page === "laws" || page === "choices") document.getElementById("main").prepend(realityBar());
  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-foot";
    footer.append(
      h("p", {}, "Magic Mapping teaches a way of thinking about magic. Laws are general. Choices belong to each story. Judgment is labelled as judgment. Titles of books, films and shows belong to their owners, and this site is unaffiliated with them."),
      h("p", {}, "No analytics, no trackers, no outside requests. Your worlds stay in this browser unless you export them."),
    );
  }
}

/** Contents list (#sectionList) and previous/next links (#pager) for a run of pages. */
export function mountPager(pages, after) {
  const file = (href) => href.split("/").pop() || "index.html";
  const here = location.pathname.split("/").pop() || "index.html";
  const i = pages.findIndex(([href]) => file(href) === here);
  const list = $("#sectionList");
  if (list) pages.slice(1).forEach(([href, label]) => list.append(h("li", {}, h("a", { href: url(href) }, label))));
  const pager = $("#pager");
  if (!pager || i < 0) return;
  if (i > 0) pager.append(h("a", { class: "ghost-btn", href: url(pages[i - 1][0]) }, "\u2190 " + pages[i - 1][1]));
  const next = pages[i + 1] || after;
  pager.append(h("a", { class: "solid-btn", href: url(next[0]) }, next[1] + " \u2192"));
}

/* ---------- download helper ---------- */
export function download(name, text, type = "text/plain") {
  const a = h("a", { href: URL.createObjectURL(new Blob([text], { type: type + ";charset=utf-8" })), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export const slugName = (s) => (s || "world").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "world";

export const SUGGEST_URL = "https://github.com/er-arcadio/magic-mapping/issues/new";
export function suggestStoryUrl(title = "") {
  const body = "Story title:\nMedium:\nOne-line summary, in your own words:\n\nRule placement (leave a rule out if the story leaves it unclear):\n- Where power lives:\n- Supply:\n- Access:\n- Population:\n- Visibility:\n- Can it be taken:\n- Scale:\n- Reach:\n- Branches:\n- Cost:\n- Awakening:\n- Skill spread:\n\nWhere the story bends its own rules:\n";
  return `${SUGGEST_URL}?title=${encodeURIComponent(title || "Suggest a story: ")}&body=${encodeURIComponent(body)}`;
}

/** Run on every page. */
export function boot(fn) {
  mountLayout();
  run(async () => { await fn(await loadData()); });
}
