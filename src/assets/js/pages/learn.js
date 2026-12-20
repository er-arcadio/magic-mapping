import { boot, fillFragments, h, $, url, LEARN } from "../ui.js";
import { ruleOf, optLabel } from "../components.js";

boot(async (data) => {
  await fillFragments();
  const here = location.pathname.split("/").pop() || "index.html";
  const idx = LEARN.findIndex(([href]) => (href.split("/").pop() || "index.html") === here);

  const list = $("#learnList");
  if (list) LEARN.slice(1).forEach(([href, label]) => list.append(h("li", {}, h("a", { href: url(href) }, label))));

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

  const pager = $("#pager");
  if (pager && idx >= 0) {
    if (idx > 0) pager.append(h("a", { class: "ghost-btn", href: url(LEARN[idx - 1][0]) }, "\u2190 " + LEARN[idx - 1][1]));
    if (idx < LEARN.length - 1) pager.append(h("a", { class: "solid-btn", href: url(LEARN[idx + 1][0]) }, LEARN[idx + 1][1] + " \u2192"));
    else pager.append(h("a", { class: "solid-btn", href: url("build/") }, "Build a world \u2192"));
  }
});
