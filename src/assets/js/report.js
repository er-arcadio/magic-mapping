// Builds one structured report from a world. The screen view, the printable sheet and the
// Markdown download all read this same object, so they cannot drift apart.
import {
  RULE_KEYS, score, tier, responseScores, shownArrivals, scrambleItems, risesItems, stability,
  beliefStart, priceStage, ethicStage, beliefCopy, ethicCopy, priceCopy, STAGE_NAMES, overlapFlags, separationHint,
} from "./engine.js";
import { analyze } from "./domains.js";
import { encodeShare } from "./share.js";

const optOf = (data, key, value) => {
  const rule = data.rules.rules.find((r) => r.key === key);
  return rule ? rule.options.find((o) => o.value === value) : null;
};
const bendOpt = (data, key, value) => data.turning.bends.find((b) => b.key === key).options.find((o) => o.value === value);

export function buildReport(world, data, now = new Date()) {
  const s = { ...world.rules, ...world.turning };
  if (world.rules.cost !== "priced") delete s.priceBend;

  const rules = data.rules.rules.map((r) => {
    const hidden = r.key === "pop" && world.rules.access === "all";
    const o = world.rules[r.key] === undefined ? null : optOf(data, r.key, world.rules[r.key]);
    return { key: r.key, label: r.label, sub: r.sub, group: r.groupLabel, value: o ? o.label : null, meaning: o ? o.description : null, derived: hidden };
  });
  const undecided = rules.filter((r) => r.value === null).map((r) => r.label);

  /* turning points */
  const bs = beliefStart(s);
  const turning = [];
  const ps = priceStage(s);
  if (world.rules.cost === "priced") turning.push({ key: "priceBend", label: "Price", stage: STAGE_NAMES[ps], title: priceCopy.title, value: bendOpt(data, "priceBend", world.turning.priceBend).label, note: bendOpt(data, "priceBend", world.turning.priceBend).description });
  else if (world.rules.cost === "free") turning.push({ key: "priceBend", label: "Price", stage: null, title: "Does not apply", value: "Magic is free", note: "" });
  else turning.push({ key: "priceBend", label: "Price", stage: null, title: "Undecided", value: "Cost is undecided", note: "" });
  const bc = beliefCopy(s);
  turning.push({ key: "beliefBend", label: "Belief", stage: "Sorting", title: bc.title, value: bc.labels[world.turning.beliefBend], note: bc.notes[world.turning.beliefBend] });
  const ec = ethicCopy(s);
  const eo = bendOpt(data, "ethicBend", world.turning.ethicBend);
  turning.push({ key: "ethicBend", label: "Ethic", stage: STAGE_NAMES[ethicStage(s)], title: ec.title, value: eo.label, note: eo.description });
  const beliefStartLabel = bs === "feared" ? "Feared" : bs === "underestimated" ? "Underestimated" : "Undecided";

  /* stages */
  const arrival = shownArrivals(s, data.arrivals).map((a) => ({ name: a.name, desc: a.desc, reasons: a.reasons }));
  const scores = responseScores(s, data.responses);
  const respList = data.responses.responses.map((r) => ({ id: r.id, name: r.name, line: r.line, score: scores[r.id].score, tier: tier(scores[r.id].score), reasons: scores[r.id].hits.map((h) => h.reason) }));
  const strong = respList.filter((r) => r.tier === "strong").sort((a, b) => b.score - a.score);
  const possible = respList.filter((r) => r.tier === "possible").sort((a, b) => b.score - a.score);
  const stab = stability(s, scores, data.responses);
  const stages = {
    arrival, scramble: scrambleItems(s), rises: risesItems(s),
    settlement: strong.length ? "Strongest fits: " + strong.map((r) => r.name).join(", ") + "." : (possible.length ? "No strong fit. The closest is " + possible[0].name + "." : "Nothing points strongly anywhere yet."),
    stability: { eq: stab.eq ? "Stability looks like " + stab.eq.names.join(" alongside ") + "." : "No single order dominates, so stability is a patchwork of local arrangements.", faults: stab.faults, none: stab.none },
  };

  /* overlap */
  const compared = RULE_KEYS.filter((k) => world.rules[k] !== undefined).length;
  const flags = overlapFlags(world.rules, data.narratives.stories);
  const pool = flags.done.length || flags.close.length ? [...flags.done, ...flags.close] : [];
  const top = (pool.length ? pool : flags.list).slice(0, 3);
  const overlap = {
    comparedRules: compared,
    verdict: flags.done.length ? "Already done" : flags.close.length ? "Close" : "No story within 75%",
    items: top.map((m) => ({
      title: m.story.title, pct: m.pct, kind: m.pct >= 90 ? "Already done" : m.pct >= 75 ? "Close" : "Nearest",
      matched: `${m.hit} of ${m.n} rules`, outcome: m.story.outcome,
      differs: m.diff.map((k) => ({ label: data.rules.rules.find((r) => r.key === k).label, story: optOf(data, k, m.story.rules[k]).label, yours: optOf(data, k, world.rules[k]).label })),
    })),
    suggestion: top.length ? separationHint(top[0], data.rules) : "",
    caveat: "Same rules do not mean the same plot. Use a flag as a prompt to change one rule the story depends on, not as a verdict.",
  };

  /* domains */
  const domains = world.domains.enabled ? { settings: world.domains, ...analyze(data.domains, world.domains) } : null;

  let code = "";
  try { code = encodeShare(world, data); } catch { code = ""; }

  return {
    title: world.name || "Untitled world", author: world.author, premise: world.premise,
    date: now.toISOString().slice(0, 10),
    rules, undecided, turning, beliefStart: beliefStartLabel, stages, responses: { strong, possible },
    overlap, domains, tools: world.tools, institutions: world.institutions,
    openQuestions: world.openQuestions, notes: world.notes, code,
  };
}
