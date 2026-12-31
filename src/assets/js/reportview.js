// Renders a report (see report.js) as the on-screen result and the printable sheet.
import { h } from "./ui.js";
import { fmt } from "./domains.js";

const lines = (n) => Array.from({ length: n }, () => h("div", { class: "ruled" }));
const para = (text) => String(text || "").split(/\n+/).filter(Boolean).map((t) => h("p", {}, t));
const lead = (x) => [x.lead ? h("strong", {}, x.lead + " ") : null, x.text];

function section(num, title, ...kids) {
  return h("section", { class: "sheet-sec" }, h("h2", {}, h("span", { class: "num" }, String(num).padStart(2, "0")), title), ...kids);
}
function table(head, rows, cls = "ref mid") {
  return h("div", { class: "tbl" }, h("table", { class: cls },
    h("thead", {}, h("tr", {}, head.map((t) => h("th", { class: t.n ? "n" : null }, t.label ?? t)))),
    h("tbody", {}, rows)));
}

export function renderReport(r) {
  const out = h("article", { class: "sheet", "aria-label": "World sheet" });

  out.append(h("header", { class: "sheet-title" },
    h("div", { class: "kicker" }, "Magic Mapping \u00b7 world sheet"),
    h("h1", {}, r.title),
    h("p", { class: "byline" }, [r.author ? "By " + r.author : "Author: ", r.author ? null : h("span", { class: "blank wide" }), " \u00b7 " + r.date]),
    r.premise ? h("p", { class: "premise" }, r.premise) : h("div", { class: "premise" }, h("span", { class: "small-note" }, "Premise"), lines(2))));

  /* 2 rules */
  out.append(section(1, "World rules",
    r.undecided.length ? h("p", { class: "small-note" }, `${r.undecided.length} undecided ${r.undecided.length === 1 ? "rule is" : "rules are"} left out of the scoring and of the story comparison: ${r.undecided.join(", ")}.`) : null,
    table(["Rule", "Choice", "What it means"], r.rules.map((x) => h("tr", {},
      h("td", {}, h("strong", {}, x.label), h("div", { class: "small-note" }, x.sub)),
      h("td", {}, x.value ?? (x.derived ? "Set by Access" : h("span", { class: "blank", "aria-label": "undecided" }))),
      h("td", {}, x.meaning ?? ""))), "ref wide rules-sheet")));

  /* 3 turning points */
  out.append(section(2, "Turning points",
    h("p", {}, "Belief starts ", h("strong", {}, r.beliefStart), ". Timing is worked out from the rules, not chosen."),
    table(["State", "Turns in", "What happens", "Bends toward"], r.turning.map((t) => h("tr", {},
      h("td", {}, h("strong", {}, t.label)), h("td", {}, t.stage || "\u2014"), h("td", {}, t.title), h("td", {}, h("strong", {}, t.value), t.note ? " \u2014 " + t.note : ""))))));

  /* 4 stages */
  const s = r.stages;
  out.append(section(3, "Stage by stage",
    h("div", { class: "stage-block" }, h("h3", {}, "1 \u00b7 Arrival: how it starts"),
      s.arrival.length ? s.arrival.map((a) => h("div", { class: "card" }, h("h4", {}, a.name), h("p", {}, a.desc), h("p", { class: "why" }, h("span", {}, "Because "), a.reasons.join(" "))))
        : h("p", {}, "A quiet arrival. Nothing in these rules forces a dramatic start.")),
    h("div", { class: "stage-block" }, h("h3", {}, "2 \u00b7 Scramble: who moves first"), h("ul", { class: "plain" }, s.scramble.map((x) => h("li", {}, x)))),
    h("div", { class: "stage-block" }, h("h3", {}, "3 \u00b7 Sorting: who rises"), s.rises.length ? s.rises.map((x) => h("p", {}, lead(x))) : h("p", { class: "small-note" }, "Undecided rules leave this stage open.")),
    h("div", { class: "stage-block" }, h("h3", {}, "4 \u00b7 Settlement: what order forms"), h("p", {}, s.settlement)),
    h("div", { class: "stage-block" }, h("h3", {}, "5 \u00b7 Stability: what holds, and what could break it"), h("p", {}, s.stability.eq),
      s.stability.faults.length ? h("ul", { class: "plain" }, s.stability.faults.map((f) => h("li", {}, lead(f)))) : h("p", {}, s.stability.none))));

  /* 5 responses */
  const resp = (title, list) => list.length ? [h("h3", {}, title), h("ul", { class: "resp-list" }, list.map((x) => h("li", {}, h("strong", {}, x.name), h("span", { class: "score" }, ` (judgment score ${x.score})`), " \u2014 " + x.line, h("div", { class: "small-note" }, x.reasons.join(" ")))))] : [];
  out.append(section(4, "Likely responses",
    h("p", { class: "small-note" }, "Scores are judgment. 3 or more is strong, 1 or 2 is possible."),
    ...resp("Strong fits", r.responses.strong), ...resp("Possible", r.responses.possible),
    !r.responses.strong.length && !r.responses.possible.length ? h("p", {}, "Nothing points anywhere yet. Choose more rules.") : null));

  /* 6 overlap */
  out.append(section(5, "Overlap with existing stories",
    h("p", {}, h("strong", {}, r.overlap.verdict), `. Compared on ${r.overlap.comparedRules} decided ${r.overlap.comparedRules === 1 ? "rule" : "rules"}. Placements are one reader\u2019s judgment.`),
    r.overlap.items.length ? r.overlap.items.map((m) => h("div", { class: "flag " + (m.kind === "Already done" ? "done" : m.kind === "Close" ? "close" : "nearest") },
      h("div", { class: "flag-top" }, h("strong", {}, m.title), h("span", { class: "flag-pct" }, `${m.kind} \u00b7 ${m.pct}%`)),
      h("p", {}, `Matches ${m.matched}. ` + (m.differs.length ? "Differs on " + m.differs.map((d) => `${d.label} (story: ${d.story}; yours: ${d.yours})`).join("; ") + "." : "Matches every rule the story sets.")),
      h("p", { class: "small-note" }, "In that story: " + m.outcome))) : h("p", {}, "Choose some rules to compare."),
    r.overlap.suggestion ? h("p", {}, h("strong", {}, "To separate your world: "), r.overlap.suggestion) : null,
    h("p", { class: "small-note" }, r.overlap.caveat)));

  /* 7 domains */
  let n = 6;
  if (r.domains) {
    const d = r.domains;
    out.append(section(n++, "Domains: this world\u2019s choices",
      h("p", { class: "small-note" }, "The seven domains and their order are general laws. The settings below are this world\u2019s choices."),
      h("p", {}, h("strong", {}, "Settings: "), `${d.reality.title}; ${d.rewind.title}; ${d.life.title}; ${d.speed.title}. `, d.summary),
      table(["Place", "Domain", { label: "Intermediate", n: 1 }, { label: "Advanced", n: 1 }, { label: "Expert", n: 1 }, { label: "Master", n: 1 }],
        d.rankRows.map((x) => h("tr", {}, h("td", {}, x.rank), h("td", {}, h("strong", {}, x.n), x.outside ? " (outside physics)" : ""), x.c.map((y) => h("td", { class: "n" }, fmt(y)))))),
      ...d.notes.map((t) => h("p", { class: "small-note" }, t)),
      h("p", {}, d.lifetime)));
  }

  /* 8 free text */
  const free = (title, text, ruled) => [h("h3", {}, title), text ? para(text) : null, ...lines(ruled)];
  out.append(section(n++, "Tools, institutions, open questions and notes",
    ...free("Tools", r.tools, r.tools ? 2 : 4),
    ...free("Institutions", r.institutions, r.institutions ? 2 : 4),
    h("h3", {}, "Open questions"),
    r.openQuestions.length ? h("ul", { class: "plain" }, r.openQuestions.map((q) => h("li", {}, q))) : null, ...lines(r.openQuestions.length ? 2 : 4),
    ...free("Notes", r.notes, r.notes ? 3 : 8)));

  out.append(h("footer", { class: "sheet-foot" }, h("span", {}, "Magic Mapping"), h("span", {}, r.date), h("span", {}, r.code ? "Share code " + r.code : "")));
  return out;
}
