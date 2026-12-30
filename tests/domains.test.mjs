import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "./helpers.mjs";
import { build, fmt, defaultSettings, analyze, spreadFor, byName } from "../src/assets/js/domains.js";

const D = data.domains;
const at = (o) => build(D, { ...defaultSettings(), ...o });

test("chain order and default years to Master", () => {
  assert.deepEqual(at({}).map((d) => [d.n, d.tot]), [["Reality", 214.1], ["Time", 136.3], ["Mind", 99.93], ["Space", 87.1], ["Energy", 81.5], ["Matter", 76.5], ["Life", 56.4]]);
});

test("the order holds for every version of Life and Time", () => {
  for (const rewind of Object.keys(D.rewind)) for (const lifeReach of Object.keys(D.lifeReach)) {
    const t = at({ rewind, lifeReach }).map((d) => d.tot);
    assert.deepEqual(t, t.slice().sort((a, b) => b - a));
  }
  assert.equal(byName(at({ rewind: "fwd" }), "Time").tot, 115.3);
  assert.equal(byName(at({ lifeReach: "sight" }), "Life").tot, 74.9);
});

test("school speed gives the example school's years", () => {
  const L = at({ speed: "0.11" });
  assert.deepEqual(byName(L, "Life").c.map((x) => x.toFixed(1)), ["0.9", "3.4", "5.0", "6.2"]);
  assert.deepEqual(byName(L, "Reality").c.map((x) => x.toFixed(1)), ["3.5", "13.0", "18.8", "23.6"]);
});

test("near-instant: every domain takes 6.7 days, first step one day", () => {
  for (const d of at({ speed: "floor" })) { assert.equal(fmt(d.tot), "6.7 days"); assert.ok(Math.abs(d.c[0] * 365.25 - 1) < 1e-9); }
});

test("speeds keep their order, so old share codes still decode", () => {
  assert.deepEqual(D.speeds.map((s) => s.id), ["floor", "0.001", "0.01", "0.1", "0.25", "0.5", "1", "2", "5", "10", "100", "0.11"]);
});

test("time formatting", () => {
  assert.equal(fmt(1 / 365.25), "1 day");
  assert.equal(fmt(30 / 365.25), "30 days");
  assert.equal(fmt(0.5), "6.0 mo");
  assert.equal(fmt(136.3), "136.3 yr");
  assert.equal(fmt(21410), "21,410 yr");
});

test("spread hand-off", () => {
  assert.equal(spreadFor(D, defaultSettings()), "stratified");
  assert.equal(spreadFor(D, { ...defaultSettings(), speed: "0.001" }), "even");
});

test("analysis: an average lifetime masters only Life (touch)", () => {
  const a = analyze(D, defaultSettings());
  assert.match(a.lifetime, /can master Life\. The rest stop at: Matter, Expert 79%; .*Reality, Intermediate 48%\./);
  assert.equal(a.schoolRows.length, 7);
  assert.match(analyze(D, { ...defaultSettings(), speed: "0.11" }).gradWand, /^Graduates in Life, Matter reach Advanced/);
});
