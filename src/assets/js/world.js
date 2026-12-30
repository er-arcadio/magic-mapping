// World document (version 1): creation, validation, migration, import, sample. No DOM access.
import { RULE_KEYS, BEND_KEYS, defaultTurning, normalizeRules } from "./engine.js";
import { spreadFor } from "./domains.js";

export const CURRENT_VERSION = 1;
export const MAX_TEXT = 20000;

export function uuid() {
  const c = globalThis.crypto;
  if (c && c.randomUUID) return c.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const r = (Math.random() * 16) | 0;
    return (t === "x" ? r : (r & 3) | 8).toString(16);
  });
}

export function newWorld(now = new Date().toISOString()) {
  return {
    version: CURRENT_VERSION, id: uuid(), name: "", author: "", premise: "",
    rules: {}, turning: defaultTurning(),
    domains: { enabled: false, reality: "keep", rewind: "back", lifeReach: "contact", speed: "1" },
    tools: "", institutions: "", openQuestions: [], notes: "",
    createdAt: now, updatedAt: now,
  };
}

/** Every future version bump gets a step here. Unknown versions are rejected. */
export function migrate(doc) {
  if (!doc || typeof doc !== "object") throw new Error("This file does not contain a world.");
  const v = doc.version;
  if (v === CURRENT_VERSION) return doc;
  throw new Error(`This world file is version ${v === undefined ? "unknown" : v}, and this site only reads version ${CURRENT_VERSION}.`);
}

const str = (v, name) => {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") throw new Error(`"${name}" must be text.`);
  return v.slice(0, MAX_TEXT);
};

/** Validate a version-1 document and return a clean copy. Throws Error with a clear message. */
export function validateWorld(input, data) {
  const doc = migrate(input);
  const w = newWorld();
  w.id = typeof doc.id === "string" && doc.id ? doc.id : w.id;
  w.name = str(doc.name, "name"); w.author = str(doc.author, "author"); w.premise = str(doc.premise, "premise");
  w.tools = str(doc.tools, "tools"); w.institutions = str(doc.institutions, "institutions"); w.notes = str(doc.notes, "notes");
  if (doc.rules !== undefined && (typeof doc.rules !== "object" || doc.rules === null || Array.isArray(doc.rules))) throw new Error('"rules" must be an object.');
  for (const [k, v] of Object.entries(doc.rules || {})) {
    const rule = data.rules.rules.find((r) => r.key === k);
    if (!rule) throw new Error(`Unknown rule "${k}".`);
    if (!rule.options.some((o) => o.value === v)) throw new Error(`"${v}" is not a valid option for ${rule.label}.`);
    w.rules[k] = v;
  }
  w.rules = normalizeRules(w.rules);
  for (const [k, v] of Object.entries(doc.turning || {})) {
    const b = data.turning.bends.find((x) => x.key === k);
    if (!b) throw new Error(`Unknown turning point "${k}".`);
    if (!b.options.some((o) => o.value === v)) throw new Error(`"${v}" is not a valid option for ${b.label}.`);
    w.turning[k] = v;
  }
  const d = doc.domains || {};
  if (d.rewind !== undefined && !(d.rewind in data.domains.rewind)) throw new Error(`Unknown rewind setting "${d.rewind}".`);
  if (d.lifeReach !== undefined && !(d.lifeReach in data.domains.lifeReach)) throw new Error(`Unknown life reach setting "${d.lifeReach}".`);
  if (d.speed !== undefined && !data.domains.speeds.some((s) => s.id === d.speed)) throw new Error(`Unknown speed setting "${d.speed}".`);
  if (d.reality !== undefined && !(d.reality in data.domains.realityModes)) throw new Error(`Unknown reality setting "${d.reality}".`);
  // Worlds saved before this setting existed used the suspended numbers
  w.domains = { enabled: !!d.enabled, reality: d.reality || "suspend", rewind: d.rewind || "back", lifeReach: d.lifeReach || "contact", speed: d.speed || "1" };
  if (doc.openQuestions !== undefined && !Array.isArray(doc.openQuestions)) throw new Error('"openQuestions" must be a list.');
  w.openQuestions = (doc.openQuestions || []).map((q) => str(q, "openQuestions")).filter((q) => q.trim()).slice(0, 200);
  for (const k of ["createdAt", "updatedAt"]) if (typeof doc[k] === "string" && !isNaN(Date.parse(doc[k]))) w[k] = doc[k];
  return w;
}

/** Parse the text of an exported file. Rejects malformed JSON and unknown versions. */
export function parseImport(text, data) {
  let doc;
  try { doc = JSON.parse(text); } catch { throw new Error("That file is not valid JSON."); }
  return validateWorld(doc, data);
}

export function exportJSON(world) { return JSON.stringify(world, null, 2) + "\n"; }

/** Prompts for rules that are still unset, used to seed the open questions list. */
export function unsetPrompts(world, data) {
  return RULE_KEYS.filter((k) => world.rules[k] === undefined && !(k === "pop" && world.rules.access === "all"))
    .map((k) => { const r = data.rules.rules.find((x) => x.key === k); return `Undecided: ${r.label} (${r.sub}).`; });
}

/** Keep seeded prompts in step with unset rules without touching the person's own questions. */
export function syncPrompts(world, data) {
  const all = data.rules.rules.map((r) => `Undecided: ${r.label} (${r.sub}).`);
  const wanted = unsetPrompts(world, data);
  const own = world.openQuestions.filter((q) => !all.includes(q));
  const keep = world.openQuestions.filter((q) => wanted.includes(q));
  return [...wanted.filter((q) => !keep.includes(q)), ...keep, ...own].filter((q, i, a) => a.indexOf(q) === i);
}

export const SAMPLE_QUESTIONS = [
  "How is magic caught in this world: contact, blood, or something else?",
  "Does being marked and carrying magic for life count as a Price? Setting Cost to priced would add the price turning point and move the Naruto match to 73%.",
  "What do 4 or 5 enchanters produce, and do weak three-person enchantments fade?",
  "A wand's exact length and narrowness, and whether a wand can be disenchanted.",
  "Who owns and copies the enchanting books?",
];

export function sampleWorld(data, now = new Date().toISOString()) {
  const w = newWorld(now);
  w.id = "sample-seven-domains";
  w.name = "The Seven Domains world";
  w.author = "Sample";
  w.premise = "Magic is caught like an infection. Nobody is born with it. Once caught, the mark appears and an unlimited source lives in the carrier for life.";
  w.rules = { ...data.domains.preset };
  w.domains = { enabled: true, reality: "suspend", rewind: "back", lifeReach: "contact", speed: "0.11" };
  w.rules.spread = spreadFor(data.domains, w.domains);
  w.rules = normalizeRules(w.rules);
  w.tools = "Wands: required for every Beginner and Intermediate, enchanted by 3 to 6 people.\nPotions and enchanted food: temporary, ingredients plus instructions from a book.\nEnchanted items: indefinite, made by 3 to 6 people from a book. Three is weak, six is strong and lasting.\nReality and Time can be held in items only as one very specific fixed application.";
  w.institutions = "The wardens of the school choose who studies Reality and Time. An eight-year school: four shared base years, then four focus years.";
  w.openQuestions = [...SAMPLE_QUESTIONS];
  w.notes = "";
  return w;
}
