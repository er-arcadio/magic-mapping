import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const j = (n) => JSON.parse(readFileSync(join(root, "data", n + ".json"), "utf8"));
export const data = {
  rules: j("rules"), turning: j("turning-points"), stages: j("stages"), arrivals: j("arrivals"),
  responses: j("responses"), narratives: j("narratives"), characters: j("characters"), domains: j("domains"),
};
export const root_ = root;
