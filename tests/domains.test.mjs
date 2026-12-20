import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "./helpers.mjs";
import { build, fmt, defaultSettings, analyze, spreadFor, byName } from "../src/assets/js/domains.js";

const D = data.domains;
const years = (s) => Object.fromEntries(build(D, s).map((d) => [d.n, d.tot.toFixed(1)]));

test("default years to mastery", () => {
  assert.deepEqual(years(defaultSettings()), { Reality: "60.0", Time: "52.2", Space: "42.0", Matter: "34.2", Mind: "31.8", Energy: "30.0", Life: "28.2" });
});

test("forward-only Time gives 77% and 46.2 years", () => {
  const t = byName(build(D, { ...defaultSettings(), rewind: "fwd" }), "Time");
  assert.equal(t.pct, 77);
  assert.equal(t.tot.toFixed(1), "46.2");
});

test("line of sight raises Life to 16", () => {
  assert.equal(byName(build(D, { ...defaultSettings(), lifeReach: "sight" }), "Life").s, 16);
});

test("near-instant: every domain takes 6.7 days, first step one day", () => {
  const L = build(D, { ...defaultSettings(), speed: "floor" });
  for (const d of L) { assert.equal(fmt(d.tot), "6.7 days"); assert.ok(Math.abs(d.c[0] * 365.25 - 1) < 1e-9); }
});

test("time formatting", () => {
  assert.equal(fmt(1 / 365.25), "1 day");
  assert.equal(fmt(30 / 365.25), "30 days");
  assert.equal(fmt(0.5), "6.0 mo");
  assert.equal(fmt(60), "60.0 yr");
  assert.equal(fmt(150), "150 yr");
});

test("spread hand-off", () => {
  assert.equal(spreadFor(D, defaultSettings()), "stratified");
  assert.equal(spreadFor(D, { ...defaultSettings(), speed: "0.001" }), "even");
});

test("analysis returns text for every default panel", () => {
  const a = analyze(D, defaultSettings());
  assert.equal(a.rankRows[0].n, "Reality");
  assert.equal(a.rankRows[6].n, "Life");
  assert.match(a.yearsAges, /master Reality after 60\.0 yr/);
  assert.equal(a.schoolRows.length, 7);
  assert.equal(a.spread, "stratified");
});
