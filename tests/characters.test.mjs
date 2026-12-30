import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "./helpers.mjs";

test("characters use real domains, levels and stories, and every domain is shown", () => {
  const domains = data.domains.domains.map((d) => d.name), levels = [...data.domains.levels, "Past Master"];
  const stories = data.narratives.stories.map((s) => s.id), used = new Set();
  for (const c of data.characters.characters) {
    assert.ok(c.name && c.from && c.why && c.domains.length, c.name);
    if (c.storyId) assert.ok(stories.includes(c.storyId), c.name);
    for (const d of c.domains) { assert.ok(domains.includes(d.domain) && levels.includes(d.level), c.name); used.add(d.domain); }
  }
  assert.deepEqual([...used].sort(), [...domains].sort());
});
