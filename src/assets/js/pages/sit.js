import { boot, $, getStore, url } from "../ui.js";
import { mountRulePicker } from "../rulepicker.js";
import { renderDonePanel } from "../components.js";
import { newWorld } from "../world.js";

boot(async (data) => {
  let rules = {};
  const done = $("#donePanel");
  const picker = mountRulePicker($("#controls"), {
    data, allowUnset: true, get: () => rules, set: (r) => { rules = r; renderDonePanel(done, rules, data); },
  });
  renderDonePanel(done, rules, data);
  $("#reset").addEventListener("click", () => { rules = {}; picker.repaint(); renderDonePanel(done, rules, data); });
  $("#toBuild").addEventListener("click", async () => {
    const w = newWorld(); w.rules = { ...rules };
    const saved = await getStore().save(w);
    location.href = url("build/?id=" + encodeURIComponent(saved.id) + "&step=1");
  });
});
