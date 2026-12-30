// Shared renderers: overlap panel, story placement table.
import { h, url, esc } from "./ui.js";
import { overlapFlags, RULE_KEYS } from "./engine.js";

export const ruleOf = (data, key) => data.rules.rules.find((r) => r.key === key);
export const optLabel = (data, key, value) => {
  if (value === undefined) return "";
  const o = ruleOf(data, key).options.find((x) => x.value === value);
  return o ? o.label : value;
};

export function flagCard(data, m, kind) {
  const label = kind === "done" ? "Already done \u00b7 " + m.pct + "%" : kind === "close" ? "Close \u00b7 " + m.pct + "%" : "Nearest \u00b7 " + m.pct + "%";
  const diffs = m.diff.length
    ? "Differs on " + m.diff.map((k) => `<b>${esc(ruleOf(data, k).label)}</b> (it's ${esc(optLabel(data, k, m.story.rules[k]))})`).join(", ") + ". Change one of these to separate your world."
    : "Matches every rule the story sets.";
  const el = h("div", { class: "flag " + (kind === "nearest" ? "nearest" : kind) });
  el.innerHTML = `<div class="flag-top"><a href="${url("narratives/story.html?id=" + encodeURIComponent(m.story.id))}"><strong>${esc(m.story.title)}</strong></a><span class="flag-pct">${label}</span></div>` +
    `<p>Matches ${m.hit} of ${m.n} rules. ${diffs}</p><p>In that story: ${esc(m.story.outcome)}</p>`;
  return el;
}

/** The "Has this been done?" panel. `rules` may have unset keys; they are skipped and noted. */
export function renderDonePanel(el, rules, data) {
  el.replaceChildren();
  const set = RULE_KEYS.filter((k) => rules[k] !== undefined).length;
  el.append(h("div", { class: "done-head" }, h("h3", {}, "Has this been done?"), h("span", {}, `Compared with ${data.narratives.stories.length} well-known stories`)));
  if (!set) { el.append(h("p", { class: "small-note" }, "Choose some rules and the comparison appears here.")); return; }
  if (set < 12) el.append(h("p", { class: "small-note" }, `${12 - set} undecided ${12 - set === 1 ? "rule is" : "rules are"} left out. Only the ${set} you chose are compared.`));
  const f = overlapFlags(rules, data.narratives.stories);
  if (f.done.length || f.close.length) {
    f.done.forEach((m) => el.append(flagCard(data, m, "done")));
    f.close.forEach((m) => el.append(flagCard(data, m, "close")));
  } else {
    el.append(h("p", { class: "small-note" }, "No well-known story is within 75% of these rules."));
    el.append(flagCard(data, f.nearest, "nearest"));
  }
}

/** 12-row placement table for one story. */
export function placementTable(data, story, mine) {
  const body = RULE_KEYS.map((k) => {
    const v = story.rules[k];
    const cells = [h("th", { scope: "row" }, ruleOf(data, k).label), h("td", {}, v === undefined ? h("span", { class: "q" }, "unclear") : optLabel(data, k, v))];
    if (mine) cells.push(h("td", { class: v !== undefined && mine[k] !== undefined && mine[k] === v ? "hit" : "" }, mine[k] === undefined ? "undecided" : optLabel(data, k, mine[k])));
    return h("tr", {}, cells);
  });
  return h("div", { class: "tbl" }, h("table", { class: "ref mid" },
    h("thead", {}, h("tr", {}, h("th", {}, "Rule"), h("th", {}, story.title), mine ? h("th", {}, "Your world") : null)),
    h("tbody", {}, body)));
}

/** Characters with their domains and rough levels. */
export function characterTable(list) {
  return h("div", { class: "tbl", tabindex: "0" }, h("table", { class: "ref mid" },
    h("thead", {}, h("tr", {}, ["Character", "Domains and rough level", "Why"].map((t) => h("th", {}, t)))),
    h("tbody", {}, list.map((c) => h("tr", {},
      h("td", {}, h("strong", {}, c.name), h("div", { class: "small-note" }, c.storyId ? h("a", { href: url("narratives/story.html?id=" + c.storyId) }, c.from) : c.from)),
      h("td", {}, c.domains.map((d) => h("div", {}, h("a", { href: url(`laws/${d.domain.toLowerCase()}.html`) }, d.domain), `, about ${d.level}`))),
      h("td", {}, c.why))))));
}
