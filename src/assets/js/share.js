// Share code: rule choices and domain settings only, never free text. Pure functions.
import { RULE_KEYS, BEND_KEYS } from "./engine.js";

const PREFIX = "MM1";
const ch = (n) => n.toString(36);

/** world -> short code, e.g. MM1 + 20 chars. `data` needs rules, turning, domains. */
export function encodeShare(world, data) {
  let out = PREFIX;
  for (const k of RULE_KEYS) {
    const opts = data.rules.rules.find((r) => r.key === k).options.map((o) => o.value);
    out += ch(opts.indexOf(world.rules[k]) + 1);
  }
  for (const k of BEND_KEYS) {
    const opts = data.turning.bends.find((b) => b.key === k).options.map((o) => o.value);
    out += ch(opts.indexOf(world.turning?.[k]) + 1);
  }
  const d = world.domains || {};
  const speedIdx = data.domains.speeds.findIndex((s) => s.id === d.speed);
  out += d.enabled ? "1" : "0";
  out += ch(Object.keys(data.domains.rewind).indexOf(d.rewind) + 1);
  out += ch(Object.keys(data.domains.lifeReach).indexOf(d.lifeReach) + 1);
  out += ch(speedIdx + 1);
  out += d.reality === "keep" ? "1" : "0"; // added later; codes without it mean reality suspended
  return out;
}

/** code -> { rules, turning, domains }. Throws Error with a plain message on bad input. */
export function decodeShare(code, data) {
  const bad = () => new Error("That share code is not valid.");
  if (typeof code !== "string" || !code.startsWith(PREFIX)) throw bad();
  const body = code.slice(PREFIX.length);
  const size = RULE_KEYS.length + BEND_KEYS.length + 4;
  if ((body.length !== size && !(body.length === size + 1 && /[01]$/.test(body))) || !/^[0-9a-z]+$/.test(body)) throw bad();
  let i = 0;
  const next = (list) => {
    const n = parseInt(body[i++], 36);
    if (n < 0 || n > list.length) throw bad();
    return n === 0 ? undefined : list[n - 1];
  };
  const rules = {};
  for (const k of RULE_KEYS) {
    const v = next(data.rules.rules.find((r) => r.key === k).options.map((o) => o.value));
    if (v !== undefined) rules[k] = v;
  }
  const turning = {};
  for (const k of BEND_KEYS) {
    const v = next(data.turning.bends.find((b) => b.key === k).options.map((o) => o.value));
    if (v !== undefined) turning[k] = v;
  }
  const enabledChar = body[i++];
  if (enabledChar !== "0" && enabledChar !== "1") throw bad();
  const rewind = next(Object.keys(data.domains.rewind));
  const lifeReach = next(Object.keys(data.domains.lifeReach));
  const speed = next(data.domains.speeds.map((s) => s.id));
  return { rules, turning, domains: { enabled: enabledChar === "1", reality: body[size] === "1" ? "keep" : "suspend", rewind: rewind || "back", lifeReach: lifeReach || "contact", speed: speed || "1" } };
}

export const shareHash = (code) => "#w=" + code;
export function codeFromHash(hash) {
  const m = /^#w=([0-9A-Za-z]+)$/.exec(hash || "");
  return m ? m[1] : null;
}
