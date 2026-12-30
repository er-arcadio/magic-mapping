import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "./helpers.mjs";
import { encodeShare, decodeShare, codeFromHash, shareHash } from "../src/assets/js/share.js";
import { newWorld, parseImport, exportJSON, sampleWorld, validateWorld, syncPrompts } from "../src/assets/js/world.js";
import { LocalStore } from "../src/assets/js/storage.js";
import { buildReport } from "../src/assets/js/report.js";
import { reportToMarkdown } from "../src/assets/js/markdown.js";
import { RULE_KEYS, normalizeRules } from "../src/assets/js/engine.js";

function randomWorld(rnd) {
  const w = newWorld();
  for (const r of data.rules.rules) if (rnd() > 0.2) w.rules[r.key] = r.options[Math.floor(rnd() * r.options.length)].value;
  w.rules = normalizeRules(w.rules);
  for (const b of data.turning.bends) w.turning[b.key] = b.options[Math.floor(rnd() * b.options.length)].value;
  w.domains = {
    reality: rnd() < 0.5 ? "keep" : "suspend",
    enabled: rnd() > 0.5, rewind: rnd() > 0.5 ? "back" : "fwd", lifeReach: rnd() > 0.5 ? "contact" : "sight",
    speed: data.domains.speeds[Math.floor(rnd() * data.domains.speeds.length)].id,
  };
  return w;
}
function lcg(seed) { let s = seed; return () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296; }

test("share code round trip for random worlds", () => {
  const rnd = lcg(7);
  for (let i = 0; i < 500; i++) {
    const w = randomWorld(rnd);
    const code = encodeShare(w, data);
    const back = decodeShare(code, data);
    assert.deepEqual(back.rules, w.rules);
    assert.deepEqual(back.turning, w.turning);
    assert.deepEqual(back.domains, w.domains);
    assert.equal(codeFromHash(shareHash(code)), code);
  }
});

test("share codes carry no free text and reject junk", () => {
  const w = newWorld(); w.name = "Secret name"; w.premise = "Secret premise";
  assert.doesNotMatch(encodeShare(w, data), /Secret/i);
  for (const bad of ["", "MM2abc", "MM1", "MM1zzzzzzzzzzzzzzzzzzz", "hello", null]) assert.throws(() => decodeShare(bad, data), /not valid/);
});

test("import rejects malformed JSON and unknown versions", () => {
  assert.throws(() => parseImport("{nope", data), /not valid JSON/);
  assert.throws(() => parseImport(JSON.stringify({ version: 2 }), data), /version 2/);
  assert.throws(() => parseImport(JSON.stringify({}), data), /version unknown/);
  assert.throws(() => parseImport("null", data), /does not contain a world/);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, rules: { where: "sideways" } }), data), /not a valid option/);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, rules: { colour: "red" } }), data), /Unknown rule/);
  assert.throws(() => parseImport(JSON.stringify({ version: 1, name: 5 }), data), /must be text/);
});

test("export then import returns the same world", () => {
  const w = sampleWorld(data);
  const back = parseImport(exportJSON(w), data);
  assert.deepEqual(back, w);
});

test("unset rules are omitted from the document", () => {
  const w = newWorld(); w.rules.where = "ownable";
  assert.deepEqual(Object.keys(validateWorld(w, data).rules), ["where"]);
});

test("seeded prompts follow unset rules", () => {
  const w = newWorld();
  assert.equal(syncPrompts(w, data).length, 12);
  w.rules = { where: "person", access: "all", pop: "all" };
  w.openQuestions = ["My own question"];
  const q = syncPrompts(w, data);
  assert.equal(q.length, 9 + 1);
  assert.ok(q.includes("My own question"));
});

test("storage falls back to memory when storage throws", async () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("blocked"); }, removeItem() {} };
  const tab = { name: "" };
  const store = new LocalStore(broken, tab);
  assert.equal(store.persistent, false);
  assert.match(store.notice, /memory/);
  const saved = await store.save(newWorld());
  assert.equal((await store.list()).length, 1);
  assert.equal((await store.get(saved.id)).id, saved.id);
  // a page load in the same tab sees the world again, with no browser storage involved
  const reloaded = new LocalStore(broken, tab);
  assert.equal((await reloaded.get(saved.id)).id, saved.id);
  await store.remove(saved.id);
  assert.equal((await store.list()).length, 0);
});

test("storage persists through a working backend and survives bad data", async () => {
  const mem = new Map();
  const backend = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  const a = new LocalStore(backend);
  const w = await a.save({ ...newWorld(), name: "One" });
  const b = new LocalStore(backend);
  assert.equal((await b.get(w.id)).name, "One");
  mem.set("magic-mapping:worlds:v1", "{broken");
  const c = new LocalStore(backend);
  assert.equal((await c.list()).length, 0);
  assert.match(c.notice, /could not be read/);
});

test("report and markdown for the sample world and an empty world", () => {
  const sample = buildReport(sampleWorld(data), data, new Date("2026-01-02"));
  assert.equal(sample.overlap.items[0].title, "Naruto");
  assert.equal(sample.overlap.items[0].pct, 82);
  assert.equal(sample.overlap.items[0].kind, "Close");
  assert.ok(sample.domains);
  assert.equal(sample.rules.length, 12);
  const md = reportToMarkdown(sample);
  assert.match(md, /^# The Seven Domains world/);
  assert.match(md, /Naruto/);
  const empty = buildReport(newWorld(), data);
  assert.equal(empty.undecided.length, 12);
  assert.ok(reportToMarkdown(empty).includes("undecided"));
});

test("share codes and worlds from before the reality setting still open, as suspended", () => {
  const w = newWorld();
  const old = encodeShare(w, data).slice(0, -1);
  assert.equal(decodeShare(old, data).domains.reality, "suspend");
  assert.throws(() => decodeShare(old + "7", data));
  assert.equal(validateWorld({ version: 1, rules: {}, domains: { enabled: true } }, data).domains.reality, "suspend");
});
