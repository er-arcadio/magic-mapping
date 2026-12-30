import { boot, h, $, url, suggestStoryUrl } from "../ui.js";
import { characterTable, placementTable, ruleOf, optLabel } from "../components.js";
import { RULE_KEYS } from "../engine.js";

boot(async (data) => {
  const id = new URLSearchParams(location.search).get("id");
  const s = data.narratives.stories.find((x) => x.id === id);
  const root = $("#storyRoot");
  root.replaceChildren();
  if (!s) {
    root.append(h("h1", {}, "Story not found"), h("p", {}, "That story is not in the library."), h("a", { class: "solid-btn", href: url("narratives/") }, "Back to the library"));
    return;
  }
  document.title = s.title + " \u00b7 Magic Mapping";
  const unclear = RULE_KEYS.filter((k) => s.rules[k] === undefined).map((k) => ruleOf(data, k).label);
  const i = data.narratives.stories.indexOf(s);
  const prev = data.narratives.stories[i - 1], next = data.narratives.stories[i + 1];
  const cast = data.characters.characters.filter((c) => c.storyId === s.id);
  root.append(
    h("header", { class: "page" }, h("div", { class: "kicker" }, "Narratives \u00b7 " + s.medium), h("h1", {}, s.title), h("p", { class: "lede" }, s.outcome)),
    h("div", { class: "notice" }, data.narratives.disclaimer),
    h("h2", { class: "sub" }, "Rule placement"),
    placementTable(data, s),
    unclear.length ? h("p", { class: "small-note" }, "Left out because the story leaves it unclear: " + unclear.join(", ") + ".") : null,
    cast.length ? h("h2", { class: "sub" }, "Characters on the seven domains") : null,
    cast.length ? characterTable(cast) : null,
    cast.length ? h("p", { class: "small-note" }, data.characters.disclaimer) : null,
    h("h2", { class: "sub" }, "Where the story bends its own rules"),
    h("p", {}, s.notes || "No notes yet. If you know a place where this story breaks its own rules, suggest one."),
    h("div", { class: "preset-row" },
      h("a", { class: "solid-btn", href: url("narratives/#comparePick") }, "Compare with another story"),
      h("a", { class: "ghost-btn", target: "_blank", rel: "noopener", href: suggestStoryUrl("Correction: " + s.title) }, "Suggest a correction")),
    h("nav", { class: "pager", "aria-label": "Stories" },
      prev ? h("a", { class: "ghost-btn", href: url("narratives/story.html?id=" + prev.id) }, "\u2190 " + prev.title) : null,
      next ? h("a", { class: "ghost-btn", href: url("narratives/story.html?id=" + next.id) }, next.title + " \u2192") : null));
});
