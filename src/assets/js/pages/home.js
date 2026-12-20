import { boot, $ } from "../ui.js";
import { countFlags } from "../engine.js";
boot(async (data) => {
  const el = $("#statLine");
  const c = countFlags(data.rules, data.narratives.stories);
  el.textContent = `The twelve rules make ${c.total.toLocaleString()} rule sets. ${c.done.toLocaleString()} of them are flagged as already done by one of ${data.narratives.stories.length} well-known stories, and ${c.close.toLocaleString()} more as close.`;
});
