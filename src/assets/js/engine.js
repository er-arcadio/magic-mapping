// Pure logic: scoring, derived timing, overlap, stage text. No DOM access.

export const RULE_KEYS = ["where", "supply", "access", "pop", "visibility", "takeable", "scale", "reach", "branches", "cost", "awaken", "spread"];
export const BEND_KEYS = ["priceBend", "beliefBend", "ethicBend"];

/** A rule matches when every key in `when` includes the world's value. Unset values never match. */
export function matches(rule, s) {
  return Object.keys(rule.when).every((k) => s[k] !== undefined && rule.when[k].includes(s[k]));
}

export function score(item, s) {
  let total = 0;
  const hits = [];
  for (const r of item.rules) if (matches(r, s)) { total += r.pts; hits.push(r); }
  return { score: total, hits };
}

export const tier = (n) => (n >= 3 ? "strong" : n >= 1 ? "possible" : "unlikely");

/** Access "all" forces population "all"; "some" cannot keep "all". Returns a new object. */
export function normalizeRules(rules, lastLimited = "circle") {
  const r = { ...rules };
  if (r.access === "all") r.pop = "all";
  else if (r.pop === "all") { if (r.access === "some") r.pop = lastLimited; else delete r.pop; }
  return r;
}

/* ---------- derived timing (1 = Scramble, 2 = Sorting) ---------- */
export function beliefStart(s) {
  if (s.awaken === undefined && s.visibility === undefined) return null;
  return s.awaken === "leaks" || s.visibility === "marked" ? "feared" : "underestimated";
}
export function priceStage(s) {
  if (s.cost !== "priced") return null;
  return s.awaken === "leaks" || s.access === "all" ? 1 : 2;
}
export function ethicStage(s) {
  return s.awaken === "leaks" || s.scale === "breaking" ? 1 : 2;
}
export const STAGE_NAMES = ["Arrival", "Scramble", "Sorting", "Settlement", "Stability"];

export function beliefCopy(s) {
  if (beliefStart(s) === "feared") return {
    title: "The fear gets tested",
    desc: "People have only seen casters at their worst: misfires, marks, panic. Now there's a chance to see them clearly.",
    notes: { corrected: "The public learns what casters can and can't do.", kept: "Someone benefits from the fear and keeps feeding it." },
    labels: { corrected: "Corrected", kept: "Kept alive" },
  };
  return {
    title: "Someone finds out they're stronger than they were told",
    desc: "Most people think magic is small, slow, or fake. Then someone demonstrates otherwise.",
    notes: { corrected: "The truth spreads, and people learn what they're capable of.", kept: "Those who know better keep everyone convinced they're weak." },
    labels: { corrected: "Corrected", kept: "Managed" },
  };
}
export function ethicCopy(s) {
  if (ethicStage(s) === 1) return { title: "The first real damage", desc: "A misfire or an attack costs lives. The public argues about what magic should be used for." };
  return { title: "The first magical crime", desc: "Someone uses magic to hurt someone else, on purpose. The public argues about what magic is for." };
}
export const priceCopy = { title: "The price surfaces", desc: "Using magic has been costing people something. Someone finally connects the pattern." };

/* ---------- turning point defaults and applicability ---------- */
export function defaultTurning() { return { priceBend: "public", beliefBend: "corrected", ethicBend: "pragmatic" }; }
export function turningApplies(key, s) { return key === "priceBend" ? s.cost === "priced" : true; }

/* ---------- arrivals ---------- */
export function arrivalScores(s, arrivals) {
  return arrivals.order.map((id) => {
    const a = arrivals.arrivals.find((x) => x.id === id);
    const r = score(a, s);
    return { id, name: a.name, desc: a.desc, score: r.score, reasons: r.hits.map((h) => h.reason) };
  }).sort((a, b) => b.score - a.score);
}
export function shownArrivals(s, arrivals) {
  const on = arrivalScores(s, arrivals);
  let shown = on.filter((o) => o.score >= 3).slice(0, 2);
  if (!shown.length && on[0] && on[0].score > 0) shown = [on[0]];
  return shown;
}

/* ---------- stage text, as plain strings ---------- */
export function scrambleItems(s) {
  const out = [];
  if (s.where === "ownable") out.push("States and companies race to seize the sites. Whoever holds the ground holds the magic.");
  if (s.awaken === "leaks") out.push("Emergency powers: curfews, quarantines, and hospitals full of misfires.");
  if (s.visibility === "marked" && s.access === "some") out.push("The marked get identified and listed before anyone knows what they can do.");
  if (s.supply === "will") out.push("The source makes its first choices, and people scramble to learn its terms.");
  if (s.awaken === "taught") out.push("The few who know how to teach it become the most sought-after people alive. They get recruited, protected, or silenced.");
  if (s.scale === "breaking" && s.access === "some") out.push("Governments hunt for the world-breakers before their rivals find them.");
  if (s.access === "all" && s.awaken === "practice") out.push("Everyone tries at once. The first competent users show up within weeks, and they aren't who anyone expected.");
  if (s.takeable === "yes") out.push("The first killings for power. Casters learn to hide what they are.");
  if (s.supply === "finite") out.push("Someone measures the supply and realizes it won't last.");
  if (s.pop === "one") out.push("The world tries to work out who this one person is and what they want.");
  if (!out.length) out.push("Things move slowly. Institutions have time to notice before anyone has to react.");
  return out.slice(0, 4);
}

/** Returns [{lead, text}] where lead is an optional bold opening. */
export function risesItems(s) {
  const items = [];
  let head = s.spread === "even"
    ? { lead: "Practice closes the gap.", text: "Most practitioners end up at about the same level, so numbers and organization matter more than any single caster." }
    : { lead: "Practice widens the gap.", text: "Most people stay dabblers. A dedicated few become vastly stronger, with blind spots a generalist wouldn't have." };
  if (s.spread === undefined) head = null;
  if (s.pop === "one") head = { lead: "Nobody else gets sorted.", text: "With a single caster, everyone else ranks by their relationship to that person." };
  if (head) items.push(head);
  if (s.reach === "bounded") items.push({ text: "Each caster's power is fixed, so people get sorted by what they can do as much as by how well." });
  else if (s.reach === "open") items.push({ text: "A skilled caster can do anything, so picking a specialty is a life decision: stay a jack-of-all-trades, or give your life to one branch." });
  if (s.branches === "tiered") items.push({ text: "The rare branches produce the rarest masters. They're the ones every institution wants to recruit or ban." });
  if (s.awaken === "taught") items.push({ text: "It has to be taught, so a good teacher matters as much as effort." });
  if (s.takeable === "yes") items.push({ text: "You can rise by taking someone else's power, not only by earning your own." });
  if (s.scale === "breaking" && s.spread === "stratified") items.push({ text: "At the top of a world-breaking skill curve, one master can outweigh an army." });
  return items;
}

export function strongResponses(scores) {
  return Object.keys(scores).filter((id) => scores[id].score >= 3).sort((a, b) => scores[b].score - scores[a].score);
}

/** Stability: which orders dominate, plus fault lines. */
export function stability(s, scores, responses) {
  const name = (id) => responses.responses.find((r) => r.id === id).name;
  const strong = strongResponses(scores).slice(0, 2);
  const eq = strong.length
    ? { names: strong.map(name) }
    : null;
  const faults = [];
  if (s.cost === "priced" && s.priceBend === "buried") faults.push({ lead: "The secret of the price.", text: "When it gets out, the settlement loses its legitimacy overnight." });
  if (s.beliefBend === "kept") faults.push(beliefStart(s) === "feared"
    ? { lead: "Fear.", text: "A generation raised under registries and suspicion eventually pushes back." }
    : { lead: "The myth.", text: "One person who learns they're stronger than they were told can break the order." });
  if (s.supply === "finite") faults.push({ lead: "The supply.", text: "No settlement survives the source running dry. Every peace is a countdown." });
  if (s.supply === "will") faults.push({ lead: "The source's terms.", text: "It can change its mind, and nobody can make it change back." });
  if (s.takeable === "yes") faults.push({ lead: "Stacking.", text: "Someone quietly takes power from others until they outweigh the settlement." });
  if (s.spread === "stratified" && s.pop !== "one") faults.push({ lead: "The next master", text: "who won't join the institution that trained them." });
  if (s.scale === "breaking" && s.access === "some") faults.push({ lead: "One miscalculation", text: "between people who can break the world." });
  if (s.branches === "tiered") faults.push({ lead: "The forbidden branches.", text: "Someone always practices them." });
  if (s.ethicBend === "unchecked") faults.push({ lead: "No shared ethic.", text: "The peace is only as stable as the current balance of force." });
  return {
    eq,
    faults: faults.slice(0, 4),
    none: "Nothing structural. This stability is real, so conflict has to come from individual characters: the moral and psychological restrictions.",
  };
}

/** Score all responses for a world. */
export function responseScores(s, responses) {
  const out = {};
  for (const r of responses.responses) out[r.id] = score(r, s);
  return out;
}

/* ---------- overlap with stories ---------- */
export function compareStory(story, s) {
  const keys = RULE_KEYS.filter((k) => story.rules[k] !== undefined && s[k] !== undefined);
  const diff = keys.filter((k) => story.rules[k] !== s[k]);
  const hit = keys.length - diff.length;
  return { story, n: keys.length, hit, pct: keys.length ? Math.round((100 * hit) / keys.length) : 0, diff };
}
export function rankedStories(s, stories) {
  return stories.map((w) => compareStory(w, s)).sort((a, b) => b.pct - a.pct || b.n - a.n);
}
export const DONE_AT = 90, CLOSE_AT = 75;
export function overlapFlags(s, stories) {
  const list = rankedStories(s, stories);
  const done = list.filter((m) => m.pct >= DONE_AT);
  const close = list.filter((m) => m.pct >= CLOSE_AT && m.pct < DONE_AT).slice(0, 3);
  return { list, done, close, nearest: list[0] };
}

/** Counts rule sets over all 9,216 combinations: best match decides the bucket. */
export function* allRuleSets(rulesData) {
  const by = Object.fromEntries(rulesData.rules.map((r) => [r.key, r.options.map((o) => o.value)]));
  const pairs = [];
  for (const a of by.access) {
    if (a === "all") pairs.push(["all", "all"]);
    else for (const p of by.pop) if (p !== "all") pairs.push([a, p]);
  }
  const free = RULE_KEYS.filter((k) => k !== "access" && k !== "pop");
  function* rec(i, cur) {
    if (i === free.length) { for (const [a, p] of pairs) yield { ...cur, access: a, pop: p }; return; }
    for (const v of by[free[i]]) yield* rec(i + 1, { ...cur, [free[i]]: v });
  }
  yield* rec(0, {});
}
export function countFlags(rulesData, stories) {
  let total = 0, done = 0, close = 0;
  for (const s of allRuleSets(rulesData)) {
    total++;
    const best = rankedStories(s, stories)[0].pct;
    if (best >= DONE_AT) done++; else if (best >= CLOSE_AT) close++;
  }
  return { total, done, close };
}
export function completeWorldCount(total, rulesData) {
  // free magic: 3 ethic x 2 belief = 6; priced: x2 price = 12. Half of rule sets are priced.
  return total / 2 * 6 + total / 2 * 12;
}

/** One-line suggestion for separating a world from its closest story. */
export function separationHint(m, rulesData) {
  if (!m) return "";
  if (!m.diff.length) return "Change any one rule that the story depends on to separate this world.";
  const rule = rulesData.rules.find((r) => r.key === m.diff[0]);
  return `Keep ${rule.label.toLowerCase()} as it is and change a rule the story leans on to move further away, or push the plot in a direction that story does not take.`;
}
