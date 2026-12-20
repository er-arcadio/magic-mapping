import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "./helpers.mjs";
import { allRuleSets, countFlags, completeWorldCount, compareStory, rankedStories, matches, score, tier, normalizeRules, priceStage, ethicStage, beliefStart } from "../src/assets/js/engine.js";

test("extraction produced the expected counts", () => {
  assert.equal(data.rules.rules.length, 12);
  assert.equal(data.responses.responses.length, 19);
  assert.equal(data.arrivals.arrivals.length, 7);
  assert.equal(data.narratives.stories.length, 22);
  assert.equal(data.domains.domains.length, 7);
});

test("rule-set and complete-world counts", () => {
  let n = 0;
  for (const _ of allRuleSets(data.rules)) n++;
  assert.equal(n, 9216);
  assert.equal(completeWorldCount(n, data.rules), 82944);
});

test("overlap flags over all rule sets: 486 done, 3,272 close", () => {
  const c = countFlags(data.rules, data.narratives.stories);
  assert.equal(c.total, 9216);
  assert.equal(c.done, 486);
  assert.equal(c.close, 3272);
});

test("scoring tiers", () => {
  assert.equal(tier(3), "strong"); assert.equal(tier(2), "possible"); assert.equal(tier(1), "possible"); assert.equal(tier(0), "unlikely");
  const r = data.responses.responses.find((x) => x.id === "pact");
  const s = { supply: "will", access: "some" };
  const out = score(r, s);
  assert.equal(out.score, 4);
  assert.ok(out.hits.every((h) => h.reason));
});

test("unset rules never match and are excluded from overlap", () => {
  assert.equal(matches({ when: { supply: ["will"] } }, {}), false);
  const naruto = data.narratives.stories.find((x) => x.id === "naruto");
  const m = compareStory(naruto, { where: "person", supply: "steady" });
  assert.equal(m.n, 2); assert.equal(m.pct, 100);
});

test("population follows access", () => {
  assert.equal(normalizeRules({ access: "all", pop: "circle" }).pop, "all");
  assert.equal(normalizeRules({ access: "some", pop: "all" }, "many").pop, "many");
});

test("derived timing", () => {
  assert.equal(priceStage({ cost: "free" }), null);
  assert.equal(priceStage({ cost: "priced", awaken: "leaks" }), 1);
  assert.equal(priceStage({ cost: "priced", awaken: "taught", access: "some" }), 2);
  assert.equal(ethicStage({ scale: "breaking", awaken: "taught" }), 1);
  assert.equal(ethicStage({ scale: "human", awaken: "taught" }), 2);
  assert.equal(beliefStart({ awaken: "taught", visibility: "marked" }), "feared");
  assert.equal(beliefStart({ awaken: "taught", visibility: "hidden" }), "underestimated");
});

test("the Seven Domains sample world: Naruto is Close at 82%", () => {
  const s = { ...data.domains.preset, pop: "all" };
  const m = rankedStories(s, data.narratives.stories)[0];
  assert.equal(m.story.id, "naruto");
  assert.equal(m.pct, 82);
  assert.deepEqual(m.diff.sort(), ["visibility", "where"]);
});

test("pricing the sample world moves Naruto to 73%", () => {
  const s = { ...data.domains.preset, pop: "all", cost: "priced" };
  const m = rankedStories(s, data.narratives.stories).find((x) => x.story.id === "naruto");
  assert.equal(m.pct, 73);
});
