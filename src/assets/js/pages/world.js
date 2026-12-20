import { boot, h, $, url, getStore, download, slugName, notice } from "../ui.js";
import { buildReport } from "../report.js";
import { reportToMarkdown } from "../markdown.js";
import { renderReport } from "../reportview.js";
import { exportJSON, newWorld } from "../world.js";
import { decodeShare, codeFromHash, shareHash, encodeShare } from "../share.js";
import { normalizeRules } from "../engine.js";

boot(async (data) => {
  window.addEventListener("hashchange", () => location.reload());
  const root = $("#worldRoot");
  root.replaceChildren();
  const store = getStore();
  const params = new URLSearchParams(location.search);
  let world = null, shared = false;

  if (params.get("id")) world = await store.get(params.get("id"));
  const code = codeFromHash(location.hash);
  if (!world && code) {
    try {
      const d = decodeShare(code, data);
      world = Object.assign(newWorld(), { name: "Shared world", rules: normalizeRules(d.rules), turning: { ...newWorld().turning, ...d.turning }, domains: d.domains });
      shared = true;
    } catch (e) { root.append(notice(e.message, "error")); }
  }
  if (store.notice) root.append(notice(store.notice, "warn"));
  if (!world) {
    root.append(h("div", { class: "doc" }, h("h1", {}, "World not found"), h("p", {}, "That world is not saved in this browser. Open one from your list, or build a new one."),
      h("a", { class: "solid-btn", href: url("build/") }, "My worlds")));
    return;
  }
  document.title = (world.name || "Untitled world") + " \u00b7 Magic Mapping";
  const report = buildReport(world, data);

  const bar = h("div", { class: "toolbar no-print" });
  const pdfHelp = h("p", { class: "small-note no-print", hidden: true }, "In the print window, choose \u201cSave as PDF\u201d as the destination.");
  bar.append(
    h("button", { class: "solid-btn", type: "button", onclick: () => window.print() }, "Print"),
    h("button", { class: "ghost-btn", type: "button", onclick: () => { pdfHelp.hidden = false; window.print(); } }, "Save as PDF"),
    h("button", { class: "ghost-btn", type: "button", onclick: () => download(slugName(world.name) + ".md", reportToMarkdown(report), "text/markdown") }, "Download Markdown"),
    h("button", { class: "ghost-btn", type: "button", onclick: () => download(slugName(world.name) + ".json", exportJSON(world), "application/json") }, "Export JSON"),
  );
  const link = location.origin + location.pathname.replace(/[^/]*$/, "") + shareHash(encodeShare(world, data));
  const copyBtn = h("button", { class: "ghost-btn", type: "button" }, "Copy share link");
  copyBtn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(link); copyBtn.textContent = "Link copied"; }
    catch { window.prompt("Copy this link. It holds rule choices only, never names or text.", link); }
  });
  bar.append(copyBtn);
  if (shared) {
    bar.append(h("button", { class: "ghost-btn", type: "button", onclick: async () => { const w = await store.save(world); location.href = url("world/?id=" + encodeURIComponent(w.id)); } }, "Save to My worlds"));
  } else {
    bar.append(h("a", { class: "ghost-btn", href: url("build/?id=" + encodeURIComponent(world.id) + "&step=7") }, "Edit"));
  }
  root.append(
    h("div", { class: "no-print" }, shared ? notice("Opened from a share link. It carries the rules and domain settings only. Names and free text are never shared.") : null, bar, pdfHelp,
      h("p", { class: "small-note" }, "The sheet below is what prints. It is black on white, readable in grayscale, and fits Letter and A4.")),
    renderReport(report));
});
