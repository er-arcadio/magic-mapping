// Plain-text version of the report. Pure function.
import { fmt } from "./domains.js";

const b = (x) => `**${x}**`;
export function reportToMarkdown(r) {
  const L = [];
  const add = (...x) => L.push(...x);
  add(`# ${r.title}`, "");
  add([r.author && `By ${r.author}`, r.date].filter(Boolean).join(" · "), "");
  if (r.premise) add(`> ${r.premise}`, "");

  add("## World rules", "", "| Rule | Choice | Meaning |", "| --- | --- | --- |");
  for (const x of r.rules) add(`| ${x.label} | ${x.value ?? (x.derived ? "Set by Access" : "_undecided_")} | ${x.meaning ?? ""} |`);
  if (r.undecided.length) add("", `_Undecided rules are left out of the scoring and the story comparison: ${r.undecided.join(", ")}._`);
  add("");

  add("## Turning points", "", `Belief starts: ${b(r.beliefStart)}.`, "");
  for (const t of r.turning) add(`- ${b(t.label)}${t.stage ? ` (turns in ${t.stage})` : ""}: ${t.value}. ${t.note}`.trim());
  add("");

  add("## Stage by stage", "", "### 1. Arrival: how it starts");
  if (r.stages.arrival.length) for (const a of r.stages.arrival) add("", `${b(a.name)}. ${a.desc}`, "", `Because: ${a.reasons.join(" ")}`);
  else add("", "A quiet arrival. Nothing in these rules forces a dramatic start.");
  add("", "### 2. Scramble: who moves first", "");
  for (const x of r.stages.scramble) add(`- ${x}`);
  add("", "### 3. Sorting: who rises", "");
  for (const x of r.stages.rises) add(`- ${x.lead ? b(x.lead) + " " : ""}${x.text}`);
  add("", "### 4. Settlement: what order forms", "", r.stages.settlement, "");
  add("### 5. Stability: what holds and what could break it", "", r.stages.stability.eq, "");
  if (r.stages.stability.faults.length) for (const f of r.stages.stability.faults) add(`- ${b(f.lead)} ${f.text}`);
  else add(r.stages.stability.none);
  add("");

  add("## Likely responses", "");
  const resp = (title, list) => {
    if (!list.length) return;
    add(`### ${title}`, "");
    for (const x of list) add(`- ${b(x.name)} (judgment score ${x.score}): ${x.line} ${x.reasons.join(" ")}`);
    add("");
  };
  resp("Strong fits", r.responses.strong);
  resp("Possible", r.responses.possible);

  add("## Overlap with existing stories", "", `Verdict: ${b(r.overlap.verdict)}. Compared on ${r.overlap.comparedRules} decided rules. Placements are one reader's judgment.`, "");
  for (const m of r.overlap.items) {
    add(`- ${b(m.title)}: ${m.kind}, ${m.pct}% (${m.matched}). ${m.differs.length ? "Differs on " + m.differs.map((d) => `${d.label} (story: ${d.story}; yours: ${d.yours})`).join(", ") + "." : "Matches every rule the story sets."}`);
  }
  if (r.overlap.suggestion) add("", r.overlap.suggestion);
  add("", `_${r.overlap.caveat}_`, "");

  if (r.domains) {
    const d = r.domains;
    add("## Domains: this world\u2019s choices", "", "_The seven domains and their order are general laws. The settings are this world\u2019s choices._", "");
    add(`Settings: ${d.reality.title}; ${d.rewind.title}; ${d.life.title}; ${d.speed.title}.`, "", d.summary, "");
    add("| Place | Domain | Intermediate | Advanced | Expert | Master |", "| --- | --- | --- | --- | --- | --- |");
    for (const x of d.rankRows) add(`| ${x.rank} | ${x.n}${x.outside ? " (outside physics)" : ""} | ${x.c.map(fmt).join(" | ")} |`);
    add("", d.lifetime, "");
  }

  for (const [title, text] of [["Tools", r.tools], ["Institutions", r.institutions]]) if (text) add(`## ${title}`, "", text, "");
  add("## Open questions", "");
  if (r.openQuestions.length) for (const q of r.openQuestions) add(`- ${q}`); else add("_None yet._");
  add("");
  add("## Notes", "", r.notes || "", "");
  add("---", "", `Magic Mapping · ${r.date}${r.code ? ` · Share code ${r.code}` : ""}`, "");
  return L.join("\n");
}
