import { boot, h, $, url, suggestStoryUrl, getStore } from "../ui.js";
import { placementTable, ruleOf, optLabel } from "../components.js";
import { RULE_KEYS } from "../engine.js";

boot(async (data) => {
  const stories = data.narratives.stories;
  $("#disclaimer").textContent = data.narratives.disclaimer;
  $("#suggest").href = suggestStoryUrl();
  $("#suggest").target = "_blank";

  const lib = $("#library");
  for (const s of stories) {
    lib.append(h("li", {}, h("a", { href: url("narratives/story.html?id=" + s.id) }, h("strong", {}, s.title)), h("span", { class: "mono-label" }, s.medium), h("span", {}, s.outcome)));
  }

  /* placements table */
  const t = $("#worksTable");
  t.append(
    h("thead", {}, h("tr", {}, h("th", {}, "Story"), RULE_KEYS.map((k) => h("th", {}, ruleOf(data, k).label)))),
    h("tbody", {}, stories.map((s) => h("tr", {}, h("td", {}, h("a", { href: url("narratives/story.html?id=" + s.id) }, s.title)), RULE_KEYS.map((k) => h("td", {}, optLabel(data, k, s.rules[k])))))),
  );

  /* compare view */
  const worlds = await getStore().list();
  const full = await Promise.all(worlds.map((w) => getStore().get(w.id)));
  const optA = () => stories.map((s) => h("option", { value: "s:" + s.id }, s.title));
  const optB = () => [...optA(), ...(full.length ? [h("optgroup", { label: "Your saved worlds" }, full.map((w) => h("option", { value: "w:" + w.id }, (w.name || "Untitled world"))))] : [])];
  const a = h("select", { id: "cmpA", "aria-label": "First story" }, optA());
  const b = h("select", { id: "cmpB", "aria-label": "Second story or one of your worlds" }, optB());
  b.selectedIndex = Math.min(1, stories.length - 1);
  $("#comparePick").append(h("label", {}, h("span", { class: "mono-label" }, "First"), a), h("label", {}, h("span", { class: "mono-label" }, "Second"), b));
  const resolve = (v) => v.startsWith("s:") ? stories.find((s) => "s:" + s.id === v) : null;
  function compare() {
    const out = $("#compareOut"); out.replaceChildren();
    const A = resolve(a.value);
    let Brules, Bname;
    if (b.value.startsWith("s:")) { const S = resolve(b.value); Brules = S.rules; Bname = S.title; }
    else { const W = full.find((w) => "w:" + w.id === b.value); Brules = W.rules; Bname = W.name || "Untitled world"; }
    const keys = RULE_KEYS.filter((k) => A.rules[k] !== undefined && Brules[k] !== undefined);
    const same = keys.filter((k) => A.rules[k] === Brules[k]);
    const rows = RULE_KEYS.map((k) => {
      const x = A.rules[k], y = Brules[k];
      const both = x !== undefined && y !== undefined;
      const state = !both ? "unclear" : x === y ? "match" : "differ";
      return h("tr", { class: "cmp-" + state }, h("th", { scope: "row" }, ruleOf(data, k).label), h("td", {}, x === undefined ? "unclear" : optLabel(data, k, x)), h("td", {}, y === undefined ? "undecided" : optLabel(data, k, y)),
        h("td", {}, state === "match" ? "Match" : state === "differ" ? "Differs" : "Not compared"));
    });
    out.append(
      h("p", {}, h("strong", {}, keys.length ? Math.round(100 * same.length / keys.length) + "%" : "n/a"), ` of ${keys.length} compared rules match (${same.length} match, ${keys.length - same.length} differ). Same rules do not mean the same plot.`),
      h("div", { class: "tbl" }, h("table", { class: "ref mid" }, h("thead", {}, h("tr", {}, h("th", {}, "Rule"), h("th", {}, A.title), h("th", {}, Bname), h("th", {}, "Result"))), h("tbody", {}, rows))));
  }
  a.addEventListener("change", compare); b.addEventListener("change", compare);
  compare();
});
