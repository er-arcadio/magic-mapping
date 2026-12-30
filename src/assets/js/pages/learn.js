import { boot, fillFragments, h, mountPager, $, url, LEARN } from "../ui.js";
import { ruleOf, optLabel } from "../components.js";

boot(async (data) => {
  await fillFragments();
  const rd = $("#ruleDetails");
  if (rd) {
    for (const rule of data.rules.rules) {
      const sec = h("section", { class: "rule-detail", id: "rule-" + rule.key },
        h("h3", { class: "sub" }, rule.label, h("span", { class: "small-note" }, rule.sub)),
        h("p", {}, rule.effect));
      for (const o of rule.options) {
        const users = data.narratives.stories.filter((s) => s.rules[rule.key] === o.value).slice(0, 3);
        sec.append(h("div", { class: "opt-detail" },
          h("h4", {}, o.label),
          h("p", {}, o.description),
          users.length
            ? h("p", { class: "small-note" }, "Stories that use it: ", users.map((s, i) => [i ? ", " : "", h("a", { href: url("narratives/story.html?id=" + s.id) }, s.title)]))
            : h("p", { class: "small-note" }, "None of the twenty-two stories uses this option."),
        ));
      }
      rd.append(sec);
    }
  }

  mountPager(LEARN, ["build/", "Build a world"]);
});
