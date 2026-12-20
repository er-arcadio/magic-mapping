// Rule picker used by the builder, the explorer and the "Where does your idea sit?" page.
import { h } from "./ui.js";
import { normalizeRules } from "./engine.js";

/**
 * @param {HTMLElement} container
 * @param {{data:object, get:()=>object, set:(rules:object)=>void, allowUnset?:boolean, showNotes?:boolean, highlight?:()=>object}} o
 */
export function mountRulePicker(container, o) {
  let lastLimited = "circle";
  function choose(key, value) {
    let r = { ...o.get() };
    if (value === undefined) delete r[key]; else r[key] = value;
    if (key === "access" && value === "all") { if (r.pop && r.pop !== "all") lastLimited = r.pop; r.pop = "all"; }
    else if (key === "access" && value !== "all" && r.pop === "all") { if (value === "some") r.pop = lastLimited; else delete r.pop; }
    if (key === "pop" && value && value !== "all") lastLimited = value;
    if (key === "pop" && value === "all" && r.access === undefined) delete r.pop;
    o.set(normalizeRules(r, lastLimited));
    paint();
  }
  function paint() {
    const rules = o.get();
    const drivers = o.highlight ? o.highlight() : {};
    container.replaceChildren();
    for (const g of o.data.rules.groups) {
      const box = h("div", { class: "group" }, h("div", { class: "group-head" }, h("span", { class: "mono-label" }, "Rule"), h("h3", {}, g.label)));
      for (const rule of o.data.rules.rules.filter((r) => r.group === g.id)) {
        if (rule.key === "pop" && rules.access === "all") continue;           // hidden: everyone
        const labelId = "rp-" + rule.key;
        const opts = rule.options.filter((opt) => !(rule.key === "pop" && opt.value === "all"));
        const chosen = rules[rule.key];
        const buttons = opts.map((opt) => h("button", {
          type: "button", id: `opt-${rule.key}-${opt.value}`,
          class: "opt" + (chosen === opt.value ? " active" : "") + (chosen === opt.value && drivers[rule.key] ? " driver" : ""),
          "aria-pressed": chosen === opt.value ? "true" : "false",
          onclick: () => choose(rule.key, opt.value),
        }, opt.label));
        if (o.allowUnset) buttons.push(h("button", {
          type: "button", class: "opt unset" + (chosen === undefined ? " active" : ""), "aria-pressed": chosen === undefined ? "true" : "false",
          onclick: () => choose(rule.key, undefined),
        }, "Undecided"));
        const sel = opts.find((x) => x.value === chosen);
        box.append(h("div", { class: "axis", role: "group", "aria-labelledby": labelId },
          h("div", { class: "axis-head" }, h("span", { class: "axis-label", id: labelId }, rule.label), h("span", { class: "axis-sub" }, rule.sub)),
          h("div", { class: "opts" }, buttons),
          h("p", { class: "axis-note" }, sel ? sel.description : (o.allowUnset ? "Undecided. This rule is left out of scoring and comparison." : "")),
        ));
      }
      container.append(box);
    }
  }
  paint();
  return { repaint: paint };
}
