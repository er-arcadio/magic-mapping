// Text and numbers that differ when a reader keeps reality (known physics) or suspends it.
// Used by extract-laws.mjs. S = suspended (the general laws as written), K = kept.
import { readFileSync } from "node:fs";
import { levelAt } from "../src/assets/js/laws.js";

const D = JSON.parse(readFileSync(new URL("../data/domains.json", import.meta.url), "utf8"));
const master = {};
for (const d of D.domains) for (const mode of ["suspend", "keep"]) {
  const y = d.yearsToMaster[mode];
  if (d.name === "Life") { master["Life (touch)"] = { ...master["Life (touch)"], [mode]: y.contact }; master["Life (line of sight)"] = { ...master["Life (line of sight)"], [mode]: y.sight }; }
  else if (d.name === "Time") { master["Time (forward and stop)"] = { ...master["Time (forward and stop)"], [mode]: y.fwd }; master["Time (all directions)"] = { ...master["Time (all directions)"], [mode]: y.back }; }
  else master[d.name] = { ...master[d.name], [mode]: y };
}
const CUM = [0.15, 0.55, 0.8, 1], STEP = [0.15, 0.4, 0.25, 0.2];
const f1 = (x) => (Math.round(x * 10 + 1e-6) / 10).toFixed(1);
const f0 = (x) => String(Math.round(x));
export const mark = (s, k) => `⟦S⟧${s}⟦K⟧${k}⟦E⟧`;
export const toSpans = (html) => html.replace(/⟦S⟧/g, '<span class="if-suspend">').replace(/⟦K⟧/g, '</span><span class="if-keep">').replace(/⟦E⟧/g, "</span>");

/** Column formulas for every table of years in the document, found by its header. */
function columns(head) {
  const h = head.join("|");
  if (/^Domain\|Intermediate\|Advanced\|Expert\|Master$/.test(h)) return CUM.map((s) => (T) => f1(T * s));
  if (/^Domain\|Beginner to Intermediate\|/.test(h)) return (first) => STEP.map((s) => (T) => f1(T * s * (Number(first) > 12 ? 2 : 1)));
  if (/^Domain\|Years to Master\|Average life/.test(h)) return [(T) => f1(T), (T) => levelAt(73.3, T), (T) => levelAt(122.5, T)];
  if (/^Domain\|Years of practice to Advanced/.test(h)) return [(T) => f1(T * 0.55), (T) => f0(T * 0.55), (T) => f0(15 + T * 0.55), (T) => f0(15 + T)];
  if (/^Domain\|Advanced at age/.test(h)) { const a = (T) => 16 + T * (0.15 + (0.4 * 4) / 3); return [(T) => f1(a(T)), (T) => f1(a(T) + T * 0.5), (T) => f1(a(T) + T * 0.9)]; }
  return null;
}
const close = (a, b) => a === b || (/^[\d.]+$/.test(a) && Math.abs(a - b) <= 0.21) || (/^\d+$/.test(a) && Math.abs(a - b) <= 1);
/** Add the kept-reality value beside each published one, after checking the published one against the formula. */
export function dualRows(head, body) {
  let cols = columns(head);
  if (!cols) return body;
  if (typeof cols === "function") cols = cols(body[0][1]);
  return body.map((r) => {
    const key = Object.keys(master).find((k) => r[0].startsWith(k));
    if (!key) throw new Error("Unknown domain row " + r[0]);
    const { suspend, keep } = master[key];
    return r.map((cell, i) => {
      if (!i) return /^Time \(all/.test(cell) ? mark(cell, cell + " (theoretical)") : /^Reality/.test(cell) ? mark(cell, cell + " (outside physics)") : cell;
      const was = cols[i - 1](suspend), now = cols[i - 1](keep);
      if (!close(cell, was)) throw new Error(`${r[0]}: published ${cell}, formula ${was}`);
      return suspend === keep ? cell : mark(cell, now);
    });
  });
}
/** "12.2 yrs" cells on the domain pages. */
const yearMap = {};
for (const { suspend, keep } of Object.values(master)) if (suspend !== keep) for (const s of CUM) yearMap[f1(suspend * s)] = f1(keep * s);
export const dualYears = (html) => html.replace(/>(\d+\.\d) yrs</g, (m, n) => (yearMap[n] ? `>${toSpans(mark(n, yearMap[n]))} yrs<` : m));

/* ---------- wording: [as written, with reality kept] ---------- */
export const DUAL = [
  // The chain
  ["and takes 33% more time to master (74.9 years against 56.4)", "and takes 29% more time to master (72.8 years against 56.4)"],
  ["because Mind's reach is not capped by a tier and its scope outgrows Space's from tier 2 up.", "because Mind can act on everyone in reach at once and breaks the focus Space depends on. Light limits the reach of both."],
  ["Mind reaches any distance it can sense while Space's reach is capped by its tier, so Mind can act from outside Space's reach and it breaks the focus every jump depends on. Space senses its whole domain instantly, and Mind's advantage is that its reach is not capped by a tier, so this holds against a Space caster who isn't expecting it and less against one who is. Narrow.", "Mind breaks the focus every jump depends on, and it can hold many minds at once. Light limits how fast either can reach the other, so Mind can no longer strike from a safe distance without delay. Narrow, and narrower than with reality suspended."],
  ["A Time caster stops time before the Mind caster can act, and a stopped mind can't read, break or shield anything.", "A Time caster slows time around the Mind caster almost to a stop before they can act, and a mind that slow can't read, break or shield anything in time."],
  ["At the top Life can create life from nothing and awaken objects, and no other domain does that.", "At the top Life can create new kinds of life and awaken objects, and no other domain does that. The material still has to come from somewhere."],
  ["Mind's reach is not capped by a tier, and distance adds no delay to it (section 10).", "Neurons set the pace, so this takes a moment to bite."],
  ["Stops the Mind caster at a resolution far below 0.2 s (53 µs at tier 1), before Mind acts", "Slows the Mind caster almost to a stop, before Mind acts"],
  ["Nothing. A stopped brain can't read or shield.", "Very little. A brain that slow can't read or shield in time, but it is never fully stopped."],
  ["| 0.4 | 70% |", "| 0.5 | 75% |"], ["| 0.2 | 60% |", "| 0.15 | 58% |"], ["| 0.3 | 65% |", "| 0.2 | 60% |"], ["| 0.8 | 90% |", "| 0.6 | 80% |"],
  ["Energy 0.15 (58%), Space 0.3 (65%), Mind 0.6 (80%), Time 0.8 (90%), Reality 0.7 (85%).", "Energy 0.15 (58%), Space 0.25 (63%), Mind 0.5 (75%), Time 0.6 (80%)."],
  ["The top of the chain is clear: Time and Reality win at 80% to 95%. The bottom is not: Matter over Life is 55%, and Space over Energy 60%. Mind over Space is 65%.", "The order survives, but the gaps shrink. Matter over Life is 55%, Space over Energy 58% and Mind over Space 60%. Energy over Matter grows to 75%, because every push Matter makes needs energy from somewhere. Time still wins at 80%."],
  // Where each domain stands
  ["| Advanced, 81% through | 2.81 | 1.81 |", "| Advanced, 90% through | 2.90 | 1.90 |"],
  ["| Advanced, 75% through | 2.75 | 1.75 |", "| Advanced, 80% through | 2.80 | 1.80 |"],
  ["| Advanced, 39% through | 2.39 | 1.39 |", "| Advanced, 43% through | 2.43 | 1.43 |"],
  ["| Intermediate, 66% through | 1.66 | 0.69 |", "| Intermediate, 80% through | 1.80 | 0.81 |"],
  ["| Advanced, 6% through | 2.06 | 1.06 |", "| Advanced, 22% through | 2.22 | 1.22 |"],
  ["| Intermediate, 85% through | 1.85 | 0.86 |", "| Advanced, just reached | 2.00 | 1.00 |"],
  ["such as Matter at Advanced 75% or Reality at Intermediate 28%.", "such as Matter at Advanced 80% or Mind at Advanced 22%."],
  ["If Matter were even with a touch Master at Advanced 50% instead, the years above Life would stretch 45% instead of 33%, and at Expert 0% they would stretch 23%.", "A domain that leaned harder on breaking physics has to be further along to be even, so it takes fewer years to master. Energy already obeyed these limits, so it doesn't move."],
  ["and Matter is put even with a touch Master at Advanced 75% (between Advanced 50% and Expert 0%, the supported range).", "and then each is moved by how much it loses when reality is kept. Matter is put even with a touch Master at Advanced 80%."],
  ["can stop an incoming object from Intermediate, Reality has", "can slow or stop an incoming object from Intermediate, Reality has"],
  ["Mind reaches every complex animal on a planet at tier 2 against Space's 25 million km, and a supercluster at tier 3 against 0.42 light years. Mind's reach is any distance it can sense, while Space's is capped by its tier.", "Mind reaches every complex animal on a planet at tier 2, all within about a fifteenth of a second at the speed of light. Beyond a planet, light slows both of them down, so Mind keeps a smaller lead."],
  // Ranges
  ["the caster senses all matter almost instantly, with no life or death restriction. Distance adds no delay.", "the caster senses matter with no life or death restriction, but only as fast as light brings the news. Across a room or a city that is too quick to notice. The Moon is 1.3 seconds away and the Sun 8.3 minutes."],
  ["the caster senses all matter everywhere.", "the caster senses all matter that light has had time to reach them from."],
  ["and sensing is near-instant.", "and sensing travels at the speed of light."],
  ["the caster senses all minds almost instantly. Distance adds no delay.", "the caster senses minds only as fast as light brings the signal, and changes them only as fast as neurons work. Anyone on Earth is within about 0.07 seconds."],
  ["the caster senses all of space instantly.", "the caster senses space only as fast as light brings the news."],
  ["Moving the caster's own self is instant,", "Setting up a jump or a door takes the time light needs to reach the far end, and stepping through a door that already stands doesn't,"],
  // Timing
  ["Every caster senses their whole domain almost instantly.", "Sensing travels at the speed of light. Within a planet that feels instant, and between planets it doesn't."],
  ["**Distance adds no delay of its own** to Matter, Energy, Mind and Life. What takes time is focus,", "**Distance adds the time light needs:** distance / c to sense, and the same again to act on what was sensed. On Earth that is under a tenth of a second. What takes most of the time is focus,"],
  ["Life force is instant. Growth spreads", "Life force moves at up to light speed. Growth spreads"],
  ["**Every domain senses its whole domain at once, and focuses to act.**", "**Every domain senses broadly, and focuses to act.**"],
  ["A caster senses their domain everywhere almost instantly: all matter, all energy, all minds, all life, all of reality, all of space, all of time. They can hold it in mind as a whole.", "A caster senses their whole domain as far as light has had time to travel, and always as it was when that light left. They can hold it in mind as a whole."],
  ["It is not charged for the distance itself.", "Distance also costs the time light takes to cross it."],
  ["The caster senses all of space at once, and any area instantly as soon as they focus on it.", "The caster senses space out to where light has had time to arrive."],
  ["Moving the caster's own self anywhere is instant. So is making a pocket or wormhole for the caster's own use.", "Nothing outruns light through space, but space itself can fold. Making a new door takes at least distance / c, because a change to space spreads at the speed of light. Once the door stands, stepping through it is a step, however far it leads. A single jump is a new door each time. Moving uphill against gravity also costs the energy of the climb."],
  ["Time is everywhere and sensed instantly.", "Time is everywhere, but there is no single \"now\" shared by all of it, so it can't be sensed or changed everywhere at once."],
  ["Willing something on all of time everywhere is instant, as soon as the thought is conjured.", "An effect on time spreads outward from the caster at the speed of light. A planet takes about 43 ms and the distance to the Sun 8.3 minutes. All of time everywhere can't be reached."],
  ["Then the caster wills the effect, and it is instant.", "Then the caster wills the effect, and it holds across the area."],
  ["| Time, all of time everywhere | None | None | None | None |", "| Time, all of time everywhere | Not possible | Not possible | Not possible | Not possible |"],
  ["| Space, move own self, pocket or own wormhole | Focus time | None | None | None |", "| Space, move own self, pocket or own wormhole | Focus time | Distance / c for a new door, none for a standing one | None | Distance / c the first time |"],
  ["All of time everywhere: nothing.", "All of time everywhere: not possible."],
  ["The distance moved doesn't matter, so the trip to Mars costs the same as moving across the room.", "These are the doors alone. Setting up the first one takes as long as light would, so a door to Mars needs 3 to 22 minutes. After that, crossing is a step."],
  ["feels it instantly.", "feels it at once."],
  ["Meanwhile the Time caster, who senses time everywhere, decides to stop all time. As soon as it is ruled, it is done instantly. If the Time caster wanted only a city, they would isolate it first.", "Meanwhile the Time caster slows the street almost to a stop. The effect crosses it in well under a millisecond, so the dagger hangs in the air."],
  ["Otherwise there is no delay.", "Light's travel time comes on top, and matters only beyond a planet."],
  ["**Life creates from nothing.** Life is the only physical domain that creates from thin air. Matter and Energy only rearrange what exists. Life makes life directly by magic, not by cells dividing, which would be far too slow.", "**Life builds from what is there.** Like Matter and Energy, Life can't create from nothing. New tissue draws its material and energy from the caster's own body, or from soil, air, food and sunlight nearby. About 1 kg of new tissue takes 1 kg of material and about a day's food."],
  ["is instant once the caster has the target,", "moves at once when the caster has the target,"],
  ["**Growth and creation** spread at a speed.", "**Growth and creation** spread at a speed, and only as fast as material, energy and heat allow. The table below is the ceiling with a full supply."],
  ["Time is everywhere, so the reaction to what is sensed is uniform. It doesn't depend on distance.", "News of the travel reaches the caster at the speed of light. On one planet that is too quick to matter."],
  // Backward time: things can be restored and the past visited, but events stand
  ["Rewind undoes anything forward-and-stop does, and the all-directions caster can also stop and skip ahead.", "Rewind repairs most of what forward-and-stop does, and the all-directions caster can also stop and skip ahead."],
  ["| Rewinds the stop and the effect | Nothing. The all-directions caster also stops and skips ahead. | 0.9 | 95% |", "| Restores what the effect did | The event still happened, and the time spent is gone. | 0.6 | 80% |"],
  ["| Rewind a mission, fast-forward a day or freeze a local area. Watch", "| Return a room to how it was hours ago, fast-forward a day or slow a local area almost to a stop. Watch"],
  ["undo the last minutes of a fight on themselves.", "restore their own body to how it was minutes ago."],
  ["build loops and accelerated chambers, and read", "build accelerated chambers and doors into the past that history allows, and read"],
  ["Rewinding a body to before it died. This overlaps", "Returning a body to how it was before it died. The death still happened. This overlaps"],
  ["The caster rewinds themselves out of any loss, which", "The caster can restore their body after a fight, though the loss still happened. That"],
  ["| Loops | Repeating a short span until a result is right. |", "| Loops | Going round a loop that always comes out the same way. The caster can take part in the past and can't change its result. |"],
  ["because rewinding undoes everything it does.", "because restoring things repairs most of what it does."],
  ["rewind is insurance against any loss, so", "being able to restore what was damaged is insurance, so"],
  // Forward time
  ["stop, slow, speed up, skip ahead, preserve and predict forward.", "slow almost to a stop, speed up, skip ahead, preserve and predict forward. A full stop can be approached and never reached, just as nothing with mass reaches the speed of light."],
  ["The sense version below reaches the same levels at 11.2, 41.2, 59.9 and 74.9 years.", "The sense version below reaches the same levels at 10.9, 40.0, 58.2 and 72.8 years."],
  ["Years are 17.3, 63.4, 92.2 and 115.3 from section 5.", "Years are 15.4, 56.4, 82.0 and 102.5 from section 5."],
  ["harming or altering a living thing reaches any distance the caster can sense.", "harming or altering a living thing reaches as far as the caster can sense, at the speed of light."],
  ["**What Life does:** Life creates life and more growth or decay.", "**What Life does:** Life builds living things out of material and energy that already exist, and drives growth or decay."],
  ["Matter and Energy can't do this. Reality can, and mixed with a little Reality they can too.", "No domain inside physics can do this. Reality can, because it steps outside."],
];

/* ---------- what a lifetime buys, with reality kept ---------- */
export function keptLifetime() {
  const rows = [
    ["Life (touch)", "Heals nearly anything by touch, using up their own body or a ready supply of food and material."],
    ["Life (line of sight)", "The same at a distance. Regrowing an arm still costs about 4 kg of material and four days' food."],
    ["Matter", "Handles billions of tonnes, if something supplies the energy. Lifting a mountain one metre takes about as much as a large bomb."],
    ["Energy", "Moves nuclear-scale energy from sources nearby. Drawing on the Sun means a round trip of nearly 17 minutes."],
    ["Space", "Opens a door to another continent in under a tenth of a second, and to Mars in minutes. Standing doors take a step."],
    ["Mind", "Holds a crowd or a city at once. Lasting changes to a mind take minutes to settle."],
    ["Time (forward and stop)", "Slows a room almost to a stop, preserves the wounded and skips ahead. Can't undo anything."],
    ["Time (all directions)", "Mends broken things and wounds, sees what happened in a place, and could in theory step back through a standing door. Can't change what happened."],
  ];
  const level = (k, y) => levelAt(y, master[k].keep);
  const mastered = (y) => Object.keys(master).filter((k) => !/Reality/.test(k) && y >= master[k].keep);
  return `<div class="if-keep"><p>With an average lifetime of practice, ${mastered(73.3).join(" and ")} reach Master, and Matter comes close. The longest life masters every domain except Reality.</p>
<h3 class="sub">What a caster can do after 73.3 years of practice</h3>
<div class="tbl" tabindex="0"><table class="ref mid"><thead><tr><th>Domain</th><th>Level</th><th>What they can do</th></tr></thead><tbody>
${rows.map(([k, t]) => `<tr><td>${k}</td><td>${level(k, 73.3)}</td><td>${t}</td></tr>`).join("\n")}
</tbody></table></div></div>`;
}
