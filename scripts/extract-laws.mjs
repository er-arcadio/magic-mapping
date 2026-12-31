// Turns seed/laws.md (the general laws, kept out of the public repo like the prototype) into
// content/laws-*.html (general laws) and content/choices-*.html (what a story decides).
// Every edit below must match exactly once per listed place, so a changed source fails loudly.
// Usage: node scripts/extract-laws.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DUAL, dualRows, dualYears, keptLifetime, mark, toSpans } from "./reality.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let md = readFileSync(join(root, "seed/laws.md"), "utf8");

/* ---------- edits: [from, to]. Reasons are in docs/DECISIONS.md ---------- */
const EDITS = [
  // Numbers that disagree with the document's own formulas or with section 4
  ["Reach of about 15 m.", "Reach of about 440 m."],
  ["Span of about 11 seconds, resolution about 30 ms.", "Span of about 5 hours, resolution about 70 µs."],
  ["Reality is at Intermediate 50% (coordinate 1.5, tier 0.56), so its reach is about 487 m and its depth is just past cosmetic.", "Reality is at Intermediate 28% (coordinate 1.28, tier 0.41), so its reach is about 170 m and its depth is still local property overrides."],
  ["| Higher | Lower | At every level, the higher beats the lower because |", "| Higher | Lower | At Master, the higher beats the lower because |"],
  // Life's shapeshifting follows the document's stated correction
  ["**Shapeshift and grow:** simple growth only, like speeding a plant or regrowing a nail.", "**Shapeshift:** animal traits on their own body, such as claws, gills or wings. **Grow:** plain growth in bulk, from a nail to a whole forest."],
  ["**Shapeshift:** partial changes to themselves, such as face or build.", "**Shapeshift:** into any living creature."],
  ["Missing master-level sensing, creating and reshaping. Can't change into another form entirely. How long after death a revival still works is open.", "Missing master-level sensing, creating and reshaping. Can't take a form that survives vacuum and radiation. A revival restores life, not lost memories."],
  ["regrows a limb, partial shapeshift, revives", "regrows a limb, shapeshifts into other creatures, revives"],
  ["into loyal thinking golems", "into thinking golems"],
  ["and it changes the years by up to 20% either way", "and it changes the years by up to about 9% either way"],
  // Forward-only Time predicts; seeing real futures needs all directions
  ["Kit:** stop, slow, speed up, skip ahead, preserve and sense forward.", "Kit:** stop, slow, speed up, skip ahead, preserve and predict forward."],
  ["**Sense:** feel the next few seconds of a place.", "**Sense:** predict the next few seconds of a place."],
  ["age things to dust. **Sense:** see future branches.", "age things to dust. **Sense:** predict how things are likely to unfold."],
  ["build accelerated chambers, and read how things will unfold.", "build accelerated chambers, and predict far ahead with great accuracy."],
  ["| Instant teaching | The caster hands a skill or memory to a student, which could shortcut years of study. | Expert |", "| Fast teaching | The caster hands a skill or memory to a student, which could shortcut years of study. It takes minutes to settle and still needs practice. | Expert |"],
  // No tier rewires a brain faster than its cells can change
  ["Monitor and rewrite all 100 trillion synapses in a brain at once, pause motor control,", "Start rewriting all 100 trillion synapses in a brain at once (they take minutes to settle), pause motor control,"],
  ["and distant targets (the source's lag, which this file doesn't use because distance adds no delay)", "and distant targets, although on one planet the delay is too small to notice"],
  ["- Life creates life from nothing and Reality rewrites what is real. Does Life create only life? Default: yes, with no separate mass limit beyond the Life power ladder's scope.\n", ""],
  // Page order and wording
  ["The sense version above reaches", "The sense version below reaches"],
  ["Exactly the same as Life (touch) below", "Exactly the same as Life (touch) above"],
  [" Preserving by stopping is confirmed.", ""],
  // Wands are a choice, so the laws do not mention them
  ["It sets reliability, control, wand use and which techniques", "It sets reliability, control and which techniques"],
  [" It also still needs a wand.", ""],
  [" Skin contact counts, and so does a wand held by the caster, so a wand works as well as a hand. A wand only reaches as far as its own length.", " Skin contact counts."],
  [" The name \"line of sight\" stays for continuity. A wand is still required through Intermediate.", ""],
  // Working notes about sources and earlier drafts
  [" Being the baseline gives it no say in its rank, and no pasted source decides it either. This section tests Life from its definition:", " Being the baseline gives it no say in its rank. Its place is tested from its definition:"],
  [" The earlier argument that Matter wins by acting from outside Life's sight is gone.", ""],
  ["because the source ladder ends tier 4 at", "because the ladder ends tier 4 at"],
  ["The source ladder said tier 2 spans \"the orbit between Earth and Venus\", but 25.1 million km is shorter than the distance to Venus at its closest, about 42 million km. A tier-2 caster", "A tier-2 caster"],
  [" I used the corrected figures.", ""],
  [" The ladder itself has no cargo measure, so this sets one.", ""],
  [" If it ranks as overpowered, the ranking comes from that reasoning.", ""],
  ["The reach column is 10 m, 10 km, 100,000 km and 100 AU (an earlier version had 1 m, 1 km, 1,000 km and 1 AU, which is superseded). Beginner depth", "Beginner depth"],
  ["- **No effect-speed table.** The earlier table of effect speeds by tier (half the speed of sound at Beginner up to 100 times at Master) is retired. Effects follow", "- **No separate effect speed.** Effects follow"],
  ["The radius column comes from the pasted source and is not independently justified, so it is used as a measure of scope and not to rank Life. The source gave no numbers for tiers 3 and 4, only a planet and a star system. Intermediate", "The radius is a judgment. It measures scope, meaning how much Life can affect at one time, and is not used to rank Life. Intermediate"],
  [" How long any of this takes depends on the story and is outside the general laws, so this file gives no durations for Life.", ""],
  ["so it is no longer limited to living things. A true soul at Past Master overlaps Mind and is flagged in section 12.", "so it is not limited to living things. At Past Master, Life gives a soul and Mind reads it."],
  ["Mind's cost matches the copying rule in section 8", "Mind's cost matches the copying rule in section 8M"],
  ["the same reflex behind the copying rule in section 8.", "the same reflex behind the copying rule in section 8M."],
  ["Several domains can reach the same result. A guess for the rule: the domain", "Several domains can reach the same result. The working rule: the domain"],
  ["Two of these line up with rules already in this file.", "Two of these line up with the general laws."],
  ["targeting limits and backlash costs may be preferences and not general constraints, so they are recorded here as tendencies a story can use.", "targeting limits and backlash costs are preferences, not general constraints. They are tendencies a story can use."],
  ["- The Wand column in section 7 comes from one world's tool rules. Does it stay as a general tendency (beginners need a focus tool) or move to world settings? Default: general tendency.\n", ""],
  // Settled by the owner after the document was written
  ["- **Higher in the chain:** from Advanced up, where casters act on purpose and reliably, the higher domain wins more often than not at equal level,", "- **Higher in the chain:** the order compares what each domain can do at Master, where the higher domain wins more often than not,"],
  [" Below Advanced every domain is weak and sloppy, so Beginner and Intermediate don't decide the order.", " Lower levels don't decide the order. Two domains may draw level or trade places on the way up, and that is good material for a story."],
  ["Higher means what section 2 says: from Advanced up, the higher domain wins more often than not at equal level, at the default effect time of 1 second.", "Higher means what section 2 says: the order is set by what each domain can do at Master."],
  ["Whether it overwrites a Master of another domain at every level is open (section 12): the default is that it", "An Expert can try to overwrite a Master, but the Master senses it and is usually strong enough to hold. Think of a brown belt facing a black belt: the black belt very likely wins, though the brown belt holds their own and may land a good move or two. To affect another domain at all, Reality"],
  ["- Does Reality overwrite a Master of another domain at every level? Default: only at the level where its own verb works, Advanced for one effect and Expert for a whole domain.\n", ""],
  ["- How long after death does revival work at Expert and at Master?\n", ""],
  ["- Mind copying: does power live in the mind, and how much can a caster hold before it crowds out their identity? See section 8.\n", ""],  ["Whether power can be copied depends on whether power lives in the mind. That is still open.", ""],
];
for (const [a, b] of EDITS) {
  const n = md.split(a).length - 1;
  if (n !== 1) throw new Error(`Edit matched ${n} times, expected 1: ${a.slice(0, 70)}`);
  md = md.replace(a, () => b);
}

// Section 10 is split across two pages. 10V marks references that belong to the Variables page.
md = md.replace(/(formula in |default effect time of 1 second \(|variables in |the next 4 ×, and so on \(|Master follows the rule in )section 10\b/g, "$1section 10V")
  .replace("in the defaults table)", "in section 10V)");

for (const [s, k] of DUAL) {
  const n = md.split(s).length - 1;
  if (n !== 1) throw new Error(`Reality wording matched ${n} times, expected 1: ${s.slice(0, 70)}`);
  const cells = (t) => t.replace(/^\| | \|$/g, "").split(" | ");
  md = md.replace(s, () => (s.startsWith("| ") ? `| ${cells(s).map((c, i) => (c === cells(k)[i] ? c : mark(c, cells(k)[i]))).join(" | ")} |` : mark(s, k)));
}

/* Paragraphs that are working notes, or that belong on another page */
const DROP = [
  /^\*\*Reading used:\*\*/, /^\*\*Corrections this makes/, /^\*\*Ranking note:\*\*/, /^\*\*What this does not use\.\*\*/, /^\*\*Open:\*\*/, /^Open: /,
  /^\*\*Status:\*\* a variant/, /^World-specific limits/, /^\*\*What changes:\*\*/,
];

// Which version of Life and Time a world uses is the writer's choice, so it leaves the chain page.
const cut = [md.indexOf("**Writer's options.**"), md.indexOf("Each version has its own row in the years chart")];
if (cut[0] < 0 || cut[1] < cut[0]) throw new Error("Writer's options not found");
const versions = md.slice(...cut).replace("**Writer's options.** ", "").split("\n");
md = md.slice(0, cut[0]) + md.slice(cut[1]);

/* ---------- headings -> blocks ---------- */
const lines = md.split("\n");
const heads = [];
lines.forEach((l, i) => { const m = /^(#{1,4}) (.+)$/.exec(l); if (m) heads.push({ depth: m[1].length, text: m[2], line: i }); });
/** Lines under a heading, up to the next heading of the same or higher level (or any heading when shallow). */
function under(text, { shallow = false, nth = 0 } = {}) {
  const at = heads.filter((x) => x.text === text)[nth];
  if (!at) throw new Error("No heading: " + text);
  const next = heads.find((x) => x.line > at.line && (shallow || x.depth <= at.depth));
  return lines.slice(at.line + 1, next ? next.line : lines.length);
}

const PAGES = { 1: ["laws/timelines.html", "Timelines"], "10V": ["choices/variables.html", "Variables"], 2: ["laws/skill.html", "Skill and power"], 3: ["laws/chain.html", "The chain"], 4: ["laws/chain.html#anchor", "Where each domain stands"], 5: ["laws/timelines.html", "Timelines"], 6: ["choices/example-world.html", "the example world"], 7: ["laws/", "The seven domains"], 8: ["laws/", "The seven domains"], 9: ["choices/tendencies.html", "Tendencies"], 10: ["laws/timing.html", "Timing, focus and fatigue"], 11: ["laws/teaching.html", "Teaching"], 12: ["choices/open-questions.html", "Open questions"] };
const link = (n) => `<a href="../${PAGES[n][0]}">${PAGES[n][1]}</a>`;
const escape = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function inline(t) {
  return toSpans(escape(t)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/section 8M/g, '<a href="../laws/mind.html">Mind</a>')
    .replace(/sections 3 and 4/g, link(3)).replace(/\bthe section (\d+) (tables?|method|times|formula)/g, (_, n, w) => `the ${w} in ${link(n)}`)
    .replace(/\(section 10 defaults\)/g, `(<a href="../choices/variables.html">Variables</a>)`)
    .replace(/\((the [^()]*?), section (\d+)\)/g, (_, a, n) => `(${a}, ${link(n)})`)
    .replace(/\b[Ss]ection (\d+V?)('s)?/g, (_, n) => link(n))
    .replace(/\(section above\)/g, "(above)")
    .replace(/\b(in|of) this file\b/g, "$1 the laws").replace(/\bthis file\b/g, "the laws").replace(/\bthis document\b/g, "these laws"));
}
function table(rows) {
  const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  let head = cells(rows[0]), body = rows.slice(2).map(cells);
  const w = head.indexOf("Wand");
  if (w >= 0) { head = head.filter((_, i) => i !== w); body = body.map((r) => r.filter((_, i) => i !== w)); }
  body = dualRows(head, body);
  const num = head.map((_, i) => i > 0 && body.every((r) => /^[\d.,×%\s]*(s|yrs|AU)?$/.test(r[i].replace(/⟦.⟧/g, ""))));
  const words = body.reduce((n, r) => Math.max(n, r.join(" ").length), 0);
  const size = words > 260 || head.length > 5 ? "wide" : head.length > 2 ? "mid" : "";
  const c = (tag, i, t) => `<${tag}${num[i] ? ' class="n"' : ""}>${inline(t)}</${tag}>`;
  return `<div class="tbl" tabindex="0"><table class="ref ${size}"><thead><tr>${head.map((t, i) => c("th", i, t)).join("")}</tr></thead><tbody>\n${body.map((r) => `<tr>${r.map((t, i) => c("td", i, t)).join("")}</tr>`).join("\n")}\n</tbody></table></div>`;
}
function render(ls) {
  const out = [];
  for (let i = 0; i < ls.length;) {
    const l = ls[i];
    if (!l.trim()) { i++; continue; }
    const hd = /^(#{2,4}) (.+)$/.exec(l);
    if (hd) { out.push(hd[1].length === 4 ? `<h4>${inline(hd[2])}</h4>` : `<h3 class="sub">${inline(hd[2])}</h3>`); i++; continue; }
    if (l.startsWith("|")) { const t = []; while (i < ls.length && ls[i].startsWith("|")) t.push(ls[i++]); out.push(table(t)); continue; }
    if (/^(- |\d+\. )/.test(l)) {
      const ordered = /^\d/.test(l), items = [];
      while (i < ls.length && (/^(- |\d+\. )/.test(ls[i]) || /^ {3}- /.test(ls[i]))) {
        if (/^ {3}- /.test(ls[i])) items.at(-1).sub.push(ls[i].trim().slice(2));
        else items.push({ t: ls[i].replace(/^(- |\d+\. )/, ""), sub: [] });
        i++;
      }
      const tag = ordered ? "ol" : "ul";
      const kept = items.filter((x) => !DROP.some((re) => re.test(x.t)));
      out.push(`<${tag} class="doc-list">\n${kept.map((x) => `<li>${inline(x.t)}${x.sub.length ? `<ul>${x.sub.map((s) => `<li>${inline(s)}</li>`).join("")}</ul>` : ""}</li>`).join("\n")}\n</${tag}>`);
      continue;
    }
    if (!DROP.some((re) => re.test(l))) out.push(`<p>${inline(l)}</p>`);
    i++;
  }
  return out.join("\n");
}
const write = (name, ...parts) => writeFileSync(join(root, "content", name + ".html"), parts.join("\n").replace(/section \d+/g, (m) => { throw new Error("Unlinked " + m + " in " + name); }) + "\n");
const h3 = (t, id) => `<h3 class="sub"${id ? ` id="${id}"` : ""}>${t}</h3>`;

/* ---------- general laws ---------- */
write("laws-skill", render(under("2. Definitions")));
write("laws-chain", render(under("3. The chain, lowest to highest")));
write("laws-anchor", render(under("4. Where each domain stands when Life (touch) reaches Master")));
write("laws-overlaps", render(under("Overlaps to settle")));
const suspended = (html) => `<div class="if-suspend">\n${html}\n</div>`;
write("laws-timelines", render(under("5. Timelines that follow (x1 speed)", { shallow: true })), h3("What a lifetime reaches"),
  render(under("What a lifetime reaches", { shallow: true })).replace(/<p><strong>What it looks like[\s\S]*$|<p>What it looks like[\s\S]*$/, (m) => suspended(m) + "\n" + keptLifetime()),
  suspended(h3("What a caster can do after 73.3 years of practice") + "\n" + render(under("What a caster can do after 73.3 years of practice"))),
  h3("Ages at Advanced"), render(under("Ages at Advanced")));

const tail = "Ranges and knock-on effects";
const dom = (id, ...parts) => write("laws-domain-" + id, ...parts.map(dualYears));
const both = (name) => [render(under(name, { nth: 0 })), h3("What else the same power does"), render(under(name, { nth: 1 }))];
dom("life", h3("Touch, the default form"), render(under("Life (touch)")), h3("Sense, the form with reach"), render(under("Life (line of sight)")), h3("Power ladder"), render(under("Life power ladder")), h3("What else the same power does"), render(under("Life (line of sight and touch)")));
for (const [id, name] of [["matter", "Matter"], ["energy", "Energy"], ["space", "Space"], ["mind", "Mind"], ["reality", "Reality"]]) dom(id, ...both(name));
{
  const all = both("Time (all directions)"), fwd = both("Time (forward and stop)");
  dom("time", h3("All directions, the default form"), ...all.slice(0, 1), h3("Forward and stop, the form without rewind"), fwd[0], h3("What else the same power does: forward and stop"), fwd[2], h3("What else the same power does: all directions"), all[2]);
}
write("laws-timing", ...["Speeds and timing", "Reaction, instinct and focus", "Effect rate by domain", "Matter, Energy, Mind and Life", "Life's speed", "Worked example: shape-shifting", "Fatigue", "Sensing time travel", "Reaction time"].map((t) => h3(t) + "\n" + render(under(t))));
write("laws-teaching", render(under("11. Teaching and learning")));

/* ---------- choices ---------- */
write("choices-versions", render(versions));
write("choices-tendencies", render(under("9. Soft tendencies and reflexes")));
write("choices-variables", ...["Other variables and defaults", "Experience multiplier", "Effect time and how much it separates domains"].map((t) => h3(t) + "\n" + render(under(t))));
write("choices-open-questions", render(under("12. Open questions")).replace(/<p><strong>(.+?)<\/strong><\/p>/g, '<h3 class="sub">$1</h3>'));
/* Creative uses, from seed/uses.md. Newer than the laws, except where the owner has since settled a point. */
{
  let u = readFileSync(join(root, "seed/uses.md"), "utf8");
  const only = " " + mark("", "(Needs reality suspended.)");
  const USES = [
    ["Energy only redistributes what exists, and Matter only rearranges it.", "Energy only redistributes what exists, and Matter only rearranges it. " + mark("", "Life builds from the caster's own body or from material nearby.")],
    ["(section 10 of `correction.md`)", "(section 10)"],
    ["A copy follows this document's laws", "A copy follows the general laws"],
    ["- Revive someone who has just died.", "- Revive the dead. Memories the brain has lost don't come back."],
    ["because it creates and removes the tissue as the size changes.", "because it " + mark("creates", "builds") + " and removes the tissue as the size changes."],
    ["A caster who shrinks to a fly's size loses the mass, and a giant gains it.", mark("A caster who shrinks to a fly's size loses the mass, and a giant gains it.", "A caster who shrinks to a fly's size has to shed the mass somewhere, and a giant has to take it in.")],
    ["- Speed follows the Life growth table in `correction.md`: a 30 m tree takes 1.25 s at Master and 8 s at Beginner.", "- Speed follows the Life growth table (section 10): a 30 m tree takes 1.25 s at Master and 8 s at Beginner" + mark(".", ", if material, energy and heat allow.")],
    ["- Sprout a forest from a bare floor in seconds, so the street turns to trunks and branches.", "- Sprout a forest from a bare floor in seconds, so the street turns to trunks and branches." + only],
    ["but not their powers unless power lives in the mind (open question in `correction.md`).", "and in theory their powers as far as the target has learned them. It is slow, starts sloppy and strains the caster's identity."],
    ["- Hand a skill or memory to a student at once (Expert).", "- Hand a skill or memory to a student (Expert). It takes minutes to settle and still needs practice."],
    ["- Teleport anywhere the caster can sense, with the same cost across a room or across a planet.", "- Teleport anywhere the caster can sense" + mark(", with the same cost across a room or across a planet.", ". No jump beats light, and climbing costs energy.")],
    ["so a Nightcrawler-like power is a jump with no light delay.", "so a Nightcrawler-like power is " + mark("a jump with no light delay.", "a jump at the speed of light, too quick to notice on Earth.")],
    ["- Rewind the caster's own mistakes or injuries (all directions only).", "- Rewind the caster's own " + mark("mistakes or injuries", "injuries, though not the mistakes that caused them") + " (all directions only)."],
    ["rewinds the caster's mistakes or an event.", mark("rewinds the caster's mistakes or an event.", "restores the caster or a place to how it was. What happened still happened.")],
    ["- Make a moment repeat for them until the caster is ready.", "- Make a moment repeat for them until the caster is ready (all directions only)."],
    ["- Rewind a shattered vase into the whole piece.", "- Rewind a shattered vase into the whole piece (all directions only)."],
    [", and it still needs a wand early on.", "." + mark("", " All of it steps outside physics.")],
    ["- Create from nothing, which Matter, Energy and Life can't do alone.", "- Create from nothing, which Matter, Energy and Life can't do alone" + mark(" unless the story allows it for every domain.", ".")],
    ["- **Time stop:** Time isolates an area and holds it, which copies a time-stopper.", "- **Time stop:** Time isolates an area and holds it" + mark("", " almost still") + ", which copies a time-stopper."],
  ];
  for (const [a, b] of USES) { if (u.split(a).length !== 2) throw new Error("Uses edit: " + a.slice(0, 60)); u = u.replace(a, () => b); }
  const parts = u.split(/^## /m), names = parts.slice(1).map((x) => x.split("\n")[0].trim());
  const body = parts.slice(1).map((x, i) => {
    const ls = x.split("\n").slice(1).map((l) => l.replace(/^### /, "#### ").replace(/^\*\*(Self|Others|Objects and world|Showpieces)\*\*$/, "#### $1"));
    const id = names[i].toLowerCase();
    return `<section id="${id}"><h2 class="sub">${names[i]}</h2>\n${render(ls)}\n<p class="small-note"><a href="../laws/${id}.html">The laws of ${names[i]}</a></p></section>`;
  });
  const intro = parts[0].split("\n").slice(1);
  write("choices-uses", render(intro), `<nav class="preset-row" aria-label="Domains">${names.map((n) => `<a class="ghost-btn" href="#${n.toLowerCase()}">${n}</a>`).join("")}</nav>`, ...body);
}
console.log("laws extracted");
