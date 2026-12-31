import { test } from "node:test";
import assert from "node:assert/strict";
import { data } from "./helpers.mjs";
import { WORLDS, LEVELS, COLUMNS } from "../scripts/worlds.mjs";

test("every domain has five levels, and every cell has two or three examples", () => {
  assert.deepEqual(Object.keys(WORLDS).sort(), data.domains.domains.map((d) => d.name).sort());
  for (const [name, d] of Object.entries(WORLDS)) {
    assert.equal(d.rows.length, LEVELS.length, name);
    d.rows.forEach((r, i) => {
      assert.equal(r.length, COLUMNS.length, `${name} ${LEVELS[i]}`);
      r.forEach((c, j) => assert.ok([2, 3].includes(c.split(" / ").length), `${name} ${LEVELS[i]} ${COLUMNS[j]}`));
    });
  }
});
