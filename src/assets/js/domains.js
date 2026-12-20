// Seven Domains module: tuning, mastery times, school summary. Pure functions, no DOM.
// Port of the "Seven Domains tuning" block in the seed prototype.

export const defaultSettings = () => ({ rewind: "back", lifeReach: "contact", speed: "1" });

export const r1 = (x) => Math.round(x * 10 + 1e-9) / 10;
export const ageF = (x) => r1(x).toFixed(1).replace(/\.0$/, "");

/** Spans under 60 days in days, under a year in months, otherwise years. */
export function fmt(y) {
  const d = y * 365.25;
  if (d < 60) {
    const v = d < 10 ? d.toFixed(1).replace(/\.0$/, "") : String(Math.round(d));
    return v + (v === "1" ? " day" : " days");
  }
  if (y < 1) return (Math.round(y * 120) / 10).toFixed(1) + " mo";
  if (y >= 100) return Math.round(y).toLocaleString("en-US") + " yr";
  return r1(y).toFixed(1) + " yr";
}

export function floorYears() { return 1 / 0.15 / 365.25; }

export function multiplier(D, speed) {
  const s = D.speeds.find((x) => x.id === speed);
  return s ? s.multiplier : 1;
}

export function build(D, settings) {
  const floor = floorYears();
  const m = multiplier(D, settings.speed);
  return D.domains.map((d, i) => {
    const s = d.score + (d.name === "Time" ? D.rewind[settings.rewind].d : 0) + (d.name === "Life" ? D.lifeReach[settings.lifeReach].d : 0);
    const pct = Math.round((100 * s) / 30);
    const tot = Math.max(floor, ((D.base * pct) / 100) * m);
    const stg = D.shares.map((sh) => tot * sh);
    const c = [stg[0], stg[0] + stg[1], stg[0] + stg[1] + stg[2], tot];
    return { n: d.name, i, s, pct, tot, stg, c, col: d.color, hex: d.hex, gov: d.governs };
  });
}
export const byName = (list, n) => list.find((d) => d.n === n);
export const ranked = (list) => list.slice().sort((a, b) => b.pct - a.pct || a.i - b.i);

/** Skill spread to hand off to the rules: evens out if Reality takes under a year. */
export function spreadFor(D, settings) {
  return byName(build(D, settings), "Reality").tot < 1 ? "even" : "stratified";
}

export function levelText(D, y, c, sel) {
  const names = D.levels;
  const i = y >= c[3] ? 4 : y >= c[2] ? 3 : y >= c[1] ? 2 : y >= c[0] ? 1 : 0;
  if (i === 0) {
    const short = c[0] - y;
    return (short <= 0.5 && !sel ? "Late Beginner" : "Beginner") + ", " + (sel ? "at least " : "") + fmt(short) + " short" + (sel ? ", continues under the wardens" : "");
  }
  if (i === 1) {
    const sp = y - c[0];
    const base = Math.abs(sp) < 0.05 ? "Intermediate, just barely" : "Intermediate, with " + fmt(sp) + " to spare";
    return sel ? "Up to " + base + ", continues under the wardens" : base;
  }
  const nm = names[i] + (i === 2 ? ", wand set down" : "");
  return sel ? "Up to " + nm + ", continues under the wardens" : nm;
}

/** Everything the page and the printable sheet need, computed from the three settings. */
export function analyze(D, settings) {
  const L = build(D, settings);
  const R = byName(L, "Reality"), T = byName(L, "Time"), LF = byName(L, "Life");
  const S = ranked(L);
  const START = D.startAge, LIFESPAN = D.lifespan, GRAD = D.graduationYears, BASE = D.base;
  const sp = D.speeds.find((s) => s.id === settings.speed) || D.speeds.find((s) => s.id === "1");

  const rankRows = S.map((d) => {
    const higher = S.filter((o) => o.pct > d.pct).length;
    const tie = S.filter((o) => o.pct === d.pct).length > 1;
    return { rank: higher + 1 + (tie ? "=" : ""), ...d };
  });

  const notes = [];
  if (settings.rewind === "fwd") notes.push("Time is scored " + T.s + " of 30 instead of 26 because it can stop and skip ahead but can't undo an outcome by rewinding. It is a judgment score, like the rest. The rewinding necklace under Tools assumes rewind is allowed; in a forward-only world use a stop or skip-ahead item instead.");
  if (settings.lifeReach === "sight") notes.push("Life is scored " + LF.s + " of 30 instead of 14 because it can act on anyone in view, not only someone touched.");
  if (settings.speed === "floor") notes.push("At this speed every domain takes the same time, because the one-day minimum for the first stage sets the total.");

  const yearsIntro = "Mastering a domain takes " + BASE + " years times its dominance, times this world\u2019s speed multiplier, which is set to " + sp.label.replace(/ \(.*\)$/, "") + ". At these settings that is " +
    fmt(R.tot) + " for Reality, " + fmt(T.tot) + " for Time, and " + fmt(LF.tot) + " for Life. The total is split 15%, 40%, 25%, and 20% across the four steps from Beginner to Master, and covers both technique and learning to draw from the source. The first step never takes less than one day.";

  const yearsRows = S.map((d) => ({ n: d.n, pct: d.pct, stg: d.stg, tot: d.tot }));
  const cumRows = S.map((d) => ({ n: d.n, c: d.c }));

  const mastered = L.filter((d) => START + d.tot <= LIFESPAN);
  const out = L.filter((d) => START + d.tot > LIFESPAN).map((d) => d.n);
  const minAdv = Math.min(...L.map((d) => d.c[1]));
  const maxAdv = Math.max(...L.map((d) => d.c[1]));
  const lmm = Math.max(LF.tot, byName(L, "Energy").tot, byName(L, "Mind").tot);
  let t = "A student who starts at " + START + " would master Reality after " + fmt(R.tot) + " and Time after " + fmt(T.tot);
  if (R.tot >= 1 && START + R.tot <= 200) t += ", at about ages " + ageF(START + R.tot) + " and " + ageF(START + T.tot) + ", and would reach only Advanced at about " + ageF(START + R.c[1]) + " and " + ageF(START + T.c[1]);
  else t += ", and would reach Advanced after " + fmt(R.c[1]) + " and " + fmt(T.c[1]);
  t += ". Life, Energy, and Mind can be mastered after " + fmt(lmm) + ". ";
  t += out.length === 7 ? "Assuming a lifespan of about " + LIFESPAN + ", no domain can be mastered in one lifetime. "
    : out.length ? "Assuming a lifespan of about " + LIFESPAN + ", " + mastered.length + " of the seven domains can be mastered in one lifetime; " + out.join(", ") + " cannot. "
      : "Assuming a lifespan of about " + LIFESPAN + ", every domain can be mastered in one lifetime. ";
  t += "The scale of Reality and Time is the case for treating them as restricted. ";
  t += minAdv >= 5 ? "Because Advanced takes " + fmt(minAdv) + " to " + fmt(maxAdv) + ", most working magicians carry a wand for their whole early career."
    : "Advanced comes after " + (fmt(minAdv) === fmt(maxAdv) ? fmt(minAdv) : fmt(minAdv) + " to " + fmt(maxAdv)) + ", so the wand phase is short.";

  const shortR = R.c[0] > GRAD && T.c[0] > GRAD;
  const schoolRestricted = shortR
    ? "Even a full-time student needs " + fmt(R.c[0]) + " in Reality and " + fmt(T.c[0]) + " in Time just to reach Intermediate, more than the " + fmt(GRAD) + " the program gives them, so selected students continue under the wardens after graduation. " +
      (R.c[1] >= 1 ? "A student who starts at " + START + " reaches Advanced at about " + ageF(START + R.c[1]) + " in Reality and " + ageF(START + T.c[1]) + " in Time" : "A student reaches Advanced after " + fmt(R.c[1]) + " in Reality and " + fmt(T.c[1]) + " in Time") +
      (R.c[1] >= 10 ? ", so a warden\u2019s seniority is measured in decades." : ".")
    : "At this speed a full-time student reaches Intermediate in Reality after " + fmt(R.c[0]) + " and in Time after " + fmt(T.c[0]) + ", inside the " + fmt(GRAD) + " the program gives them, so the wardens\u2019 selection decides who goes further, not the clock.";

  const openList = L.filter((d) => D.openDomains.includes(d.n));
  const adv = openList.filter((d) => GRAD >= d.c[1]).map((d) => d.n);
  const gradWand = adv.length === 0 ? "No graduate reaches Advanced, so every graduate still needs a wand."
    : adv.length === openList.length ? "Every graduate in an open domain reaches Advanced and can set the wand down."
      : "Graduates in " + adv.join(", ") + " reach Advanced and can set the wand down; the rest still need one.";

  const focus = openList.slice().sort((a, b) => a.c[0] - b.c[0] || a.i - b.i).map((d) => [d, false])
    .concat(D.selectedDomains.map((n) => byName(L, n)).sort((a, b) => a.c[0] - b.c[0]).map((d) => [d, true]));
  const schoolRows = focus.map(([d, sel]) => {
    const share = GRAD / d.tot;
    return {
      n: d.n, selected: sel, reach: fmt(d.c[0]), years: (sel ? "Up to " : "") + fmt(GRAD),
      share: share >= 1 ? "100%" : share < 0.005 ? "under 1%" : Math.round(100 * share) + "%",
      level: levelText(D, GRAD, d.c, sel),
    };
  });

  const tots = openList.map((d) => d.tot);
  const ratio = Math.max(...tots) / Math.min(...tots);
  const schoolGap = ratio < 1.05
    ? "Mastery times are the same across the open domains at this speed, so a fixed 4+4 treats every student alike."
    : "A fixed 4+4 does not give every student the same result, because mastery times differ by a factor of about " + ratio.toFixed(1) + " across the open domains. " + (settings.speed === "1" ? "At standard speed, two adjustments keep the structure and close the gap: a residency after graduation of a few months for Matter and one to two years for Space, and a second minor for Life students, who finish with the most time to spare. Graduates then leave able to pursue mastery on their own, which is what the school is for." : "At this speed the program would need a different length per domain to leave every graduate at the same level.");

  const minT = Math.min(...L.map((d) => d.tot)), maxT = Math.max(...L.map((d) => d.tot));
  const rewindRow = D.rewind[settings.rewind], lifeRow = D.lifeReach[settings.lifeReach];
  const spreadValue = R.tot < 1 ? "even" : "stratified";
  return {
    list: L, rankRows, notes, yearsIntro, yearsRows, cumRows, yearsAges: t, schoolRestricted, gradWand, schoolRows, schoolGap,
    brYears: "Reality takes " + fmt(R.tot) + " to master and Life " + fmt(LF.tot) + ".",
    spreadYears: "Mastery takes " + fmt(minT) + " to " + fmt(maxT) + (R.c[1] >= 10 ? ", and a warden\u2019s seniority is measured in decades." : "."),
    rewind: { title: rewindRow.t, note: rewindRow.note, row: rewindRow.row },
    life: { title: lifeRow.t, note: lifeRow.note, row: lifeRow.row },
    speed: { title: sp.label, row: "Reality takes " + fmt(R.tot) + " to master and Life " + fmt(LF.tot) + "." },
    summary: "At these settings Reality takes " + fmt(R.tot) + " to master and Life " + fmt(LF.tot) + "." + (R.tot < 1 ? " The Skill spread rule is set to Evens out." : ""),
    spread: spreadValue,
  };
}
