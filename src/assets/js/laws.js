// The general laws of magic as formulas. Pure functions, no DOM.
// c is the level coordinate: 0 start of Beginner, 1 Intermediate, 2 Advanced, 3 Expert, 4 Master.

export const LEVELS = ["Beginner", "Intermediate", "Advanced", "Expert", "Master"];
const STEPS = [0.15, 0.40, 0.25, 0.20];
export const CUMULATIVE = [0, 0.15, 0.55, 0.80, 1];

/* ---------- skill and power ---------- */
/** Share of the time to Master (years of effective practice / years to Master) -> level coordinate. */
export function coordFromShare(s) {
  if (s >= 1 - 1e-12) return 4;
  let i = 0;
  while (s >= CUMULATIVE[i + 1]) i++;
  return i + (s - CUMULATIVE[i]) / STEPS[i];
}
/** Power tier while skill is still growing. */
export const tierFromCoord = (c) => (c <= 2 ? (c * c) / 4 : c - 1);
/** Power tier for any amount of practice. Skill stops at Master; power does not. */
export function tierFromShare(s) {
  if (s <= 1) return tierFromCoord(coordFromShare(s));
  return 3 + (Math.sqrt(9 + 8 * (s - 1)) - 3) / 2;
}
/** Plain description of a caster's level, for example "Expert 79%" or "Master, tier 3.2". */
export function levelAt(years, yearsToMaster) {
  const s = years / yearsToMaster;
  if (s >= 1 - 1e-12) return "Master, tier " + (Math.floor(tierFromShare(s) * 10 + 0.5) / 10).toFixed(1);
  const c = coordFromShare(Math.max(0, s));
  const pct = Math.min(99, Math.round((c - Math.floor(c)) * 100));
  return LEVELS[Math.floor(c)] + " " + pct + "%";
}

/* ---------- contests ---------- */
/** Seconds a caster needs to react, from a human start to a reflex at Master. */
export const reactionTime = (c) => 0.25 * 0.2 ** (c / 4);
/** Chance that the higher domain wins. D is its answer advantage, T the seconds its effect takes to land. */
export function winChance(D, T, c) {
  const L = reactionTime(c);
  const W = Math.max(0, T - L);
  return 0.5 + (D / 2) * (1 - Math.exp(-W / L));
}
