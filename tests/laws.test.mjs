// The published tables must agree with the formulas on the same pages.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { data, root_ } from "./helpers.mjs";
import { CUMULATIVE, coordFromShare, tierFromCoord, tierFromShare, levelAt, winChance, reactionTime } from "../src/assets/js/laws.js";

// The published, reality-suspended figures. scripts/reality.mjs checks the kept ones against the same formulas.
const read = (n) => readFileSync(join(root_, "content", n), "utf8").replace(/<span class="if-keep">.*?<\/span>/g, "").replace(/<div class="if-keep">[\s\S]*?<\/table><\/div><\/div>/g, "");
const text = (h) => h.replace(/<[^>]+>/g, "").trim();
const rows = (name) => [...read(name).matchAll(/<tr>(.*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/g)].map((c) => text(c[1])));
const time = data.domains.domains.find((d) => d.name === "Time").yearsToMaster, life = data.domains.domains.find((d) => d.name === "Life").yearsToMaster;
const master = (label) => /^Life \(line/.test(label) ? life.suspend.sight : /^Life/.test(label) ? life.suspend.contact : /^Time \(f/.test(label) ? time.suspend.fwd : /^Time/.test(label) ? time.suspend.back
  : data.domains.domains.find((d) => label.startsWith(d.name))?.yearsToMaster.suspend;

test("years table matches the master years and the 15/40/25/20 split", () => {
  const list = rows("laws-timelines.html").filter((r) => r.length >= 5 && master(r[0]) && r.slice(1, 5).every((x) => /^[\d.]+$/.test(x)));
  assert.ok(list.length >= 9, "found " + list.length);
  for (const r of list.slice(0, 9)) CUMULATIVE.slice(1).forEach((s, i) => assert.ok(Math.abs(Number(r[i + 1]) - s * master(r[0])) <= 0.11, r.join(" ")));
});

test("levels in the lifetime tables match the formula", () => {
  let checked = 0;
  for (const r of rows("laws-timelines.html").filter((x) => master(x[0]))) for (const c of r.slice(1)) {
    const m = /^(Beginner|Intermediate|Advanced|Expert) (\d+)%/.exec(c);
    if (!m) continue;
    const ok = [73.3, 122.5, 58.3, 57.3, 107.5].some((y) => { const [n, p] = levelAt(y, master(r[0])).split(" "); return n === m[1] && Math.abs(parseInt(p, 10) - Number(m[2])) <= 1; });
    assert.ok(ok, r[0] + ": " + c);
    checked++;
  }
  assert.ok(checked >= 18, "checked " + checked);
});

test("power tiers", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(tierFromCoord), [0, 0.25, 1, 2, 3]);
  assert.equal(coordFromShare(0.55), 2);
  assert.deepEqual([1, 3, 6, 10, 15].map((s) => +tierFromShare(s).toFixed(9)), [3, 4, 5, 6, 7]);
});

test("win chances at one second match the chain table", () => {
  assert.equal(reactionTime(0), 0.25);
  assert.ok(Math.abs(reactionTime(4) - 0.05) < 1e-12);
  assert.deepEqual([0.1, 0.4, 0.2, 0.3, 0.8, 0.9, 0.6].map((d) => Math.round(1000 * winChance(d, 1, 2)) / 10), [55, 70, 60, 65, 90, 95, 80]);
});

test("laws carry no wands or world settings", () => {
  for (const f of readdirSync(join(root_, "content")).filter((x) => x.startsWith("laws-"))) assert.doesNotMatch(read(f), /\b(wands?|wardens?|potions?|pasted|section \d)\b/i, f);
});
