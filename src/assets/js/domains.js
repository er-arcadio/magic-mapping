// The seven domains at one world's settings: versions of Life and Time, and mastery speed. Pure functions, no DOM.
import { levelAt } from "./laws.js";

export const defaultSettings = () => ({ reality: "keep", rewind: "back", lifeReach: "contact", speed: "1" });

export const r1 = (x) => Math.round(x * 10 + 1e-9) / 10;

/** Spans under 60 days in days, under a year in months, otherwise years. */
export function fmt(y) {
  const d = y * 365.25;
  if (d < 60) {
    const v = d < 10 ? d.toFixed(1).replace(/\.0$/, "") : String(Math.round(d));
    return v + (v === "1" ? " day" : " days");
  }
  if (y < 1) return (Math.round(y * 120) / 10).toFixed(1) + " mo";
  if (y >= 1000) return Math.round(y).toLocaleString("en-US") + " yr";
  return r1(y).toFixed(1) + " yr";
}

/** Shortest total: the first step never takes less than one day. */
export const floorYears = () => 1 / 0.15 / 365.25;

const speedOf = (D, id) => D.speeds.find((x) => x.id === id) || D.speeds.find((x) => x.id === "1");

/** Domains from the top of the chain to the bottom, with cumulative years to Intermediate, Advanced, Expert and Master. */
export function build(D, settings) {
  const m = speedOf(D, settings.speed).multiplier;
  return D.domains.map((d, i) => {
    const y = d.yearsToMaster[settings.reality];
    const base = typeof y === "number" ? y : y[settings[d.by]];
    const tot = Math.max(floorYears(), base * m);
    let sum = 0;
    const c = D.shares.map((s) => (sum += s) * tot);
    return { n: d.name, rank: i + 1, tag: settings.reality !== "keep" ? "" : d.name === "Reality" ? "outside physics" : d.name === "Time" && settings.rewind === "back" ? "theoretical" : "", tot, c, col: d.color, hex: d.hex, gov: d.governs };
  });
}
export const byName = (list, n) => list.find((d) => d.n === n);

/** Skill spread to hand off to the rules: evens out if Reality takes under a year. */
export function spreadFor(D, settings) {
  return byName(build(D, settings), "Reality").tot < 1 ? "even" : "stratified";
}

/** Everything the choices pages and the printable sheet need, computed from the three settings. */
export function analyze(D, settings) {
  const L = build(D, settings);
  const R = byName(L, "Reality"), T = byName(L, "Time"), LF = byName(L, "Life");
  const GRAD = D.graduationYears, LIFE = D.averageLifetime;
  const sp = speedOf(D, settings.speed);
  const up = L.slice().reverse();

  const mastered = up.filter((d) => LIFE >= d.tot).map((d) => d.n);
  const lifetime = `With ${LIFE} years of practice, an average lifetime, a caster ` +
    (mastered.length === 7 ? "can master any of the seven domains." : mastered.length ? `can master ${mastered.join(", ")}. The rest stop at: ` + up.filter((d) => LIFE < d.tot).map((d) => `${d.n}, ${levelAt(LIFE, d.tot)}`).join("; ") + "." : "masters none of the seven.") +
    " Every figure assumes a teacher at each step, give or take 20%.";

  const schoolRestricted = R.c[0] > GRAD && T.c[0] > GRAD
    ? `Even a full-time student needs ${fmt(R.c[0])} in Reality and ${fmt(T.c[0])} in Time just to reach Intermediate, more than the ${fmt(GRAD)} the program gives them, so selected students continue under the wardens after graduation.`
    : `A full-time student reaches Intermediate in Reality after ${fmt(R.c[0])} and in Time after ${fmt(T.c[0])}, inside the ${fmt(GRAD)} the program gives them. Advanced takes ${fmt(R.c[1])} and ${fmt(T.c[1])}, so the wardens\u2019 selection decides who starts, and years of further study decide who goes on.`;

  const open = up.filter((d) => D.openDomains.includes(d.n));
  const adv = open.filter((d) => GRAD >= d.c[1]).map((d) => d.n);
  const gradWand = adv.length === 0 ? "No graduate reaches Advanced, so every graduate still needs a wand."
    : adv.length === open.length ? "Every graduate in an open domain reaches Advanced and can set the wand down."
      : `Graduates in ${adv.join(", ")} reach Advanced and can set the wand down. The rest still need one.`;

  const schoolRows = [...open, ...up.filter((d) => D.selectedDomains.includes(d.n))].map((d) => {
    const share = Math.round((100 * GRAD) / d.tot);
    return { n: d.n, selected: D.selectedDomains.includes(d.n), reach: fmt(d.c[0]), years: fmt(GRAD), share: share >= 100 ? "100%" : share < 1 ? "under 1%" : share + "%", level: levelAt(GRAD, d.tot) };
  });
  const ratio = open.at(-1).tot / open[0].tot;
  const schoolGap = ratio < 1.05
    ? "Mastery times are the same across the open domains at this speed, so a fixed program treats every student alike."
    : `A fixed program does not give every student the same result, because mastery times differ by a factor of about ${ratio.toFixed(1)} across the open domains.`;

  const spread = spreadFor(D, settings);
  const row = `Reality takes ${fmt(R.tot)} to master and Life ${fmt(LF.tot)}.`;
  const keep = settings.reality === "keep";
  const rw = D.rewind[settings.rewind], lf = D.lifeReach[settings.lifeReach];
  return {
    rankRows: L, lifetime, schoolRestricted, gradWand, schoolRows, schoolGap, spread,
    notes: [
      settings.speed === "floor" ? "At this speed every domain takes the same time, because the one-day minimum for the first step sets the total." : null,
      settings.reality === "keep" ? `Reality steps outside physics. To stay realistic, leave it out of this world.${settings.rewind === "back" ? " Going back in time is allowed in theory, but nobody has done it, and the past can't be changed." : ""}` : null,
    ].filter(Boolean),
    reality: { title: D.realityModes[settings.reality].t, note: D.realityModes[settings.reality].note },
    brYears: row,
    spreadYears: `Mastery takes ${fmt(LF.tot)} to ${fmt(R.tot)}.`,
    rewind: { title: rw.t, row: (keep && rw.keepRow) || rw.row, note: (keep && rw.keepNote) || rw.note }, life: { title: lf.t, row: lf.row }, speed: { title: sp.label, row },
    summary: "At these settings " + row + (spread === "even" ? " The Skill spread rule is set to Evens out." : ""),
  };
}
