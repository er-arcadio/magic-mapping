import { boot, h, $, esc, getStore, url } from "../ui.js";
import { mountRulePicker } from "../rulepicker.js";
import { renderDonePanel, ruleOf, optLabel } from "../components.js";
import {
  score, tier, matches, responseScores, strongResponses, shownArrivals, scrambleItems, risesItems, stability, beliefStart, priceStage, ethicStage,
  beliefCopy, ethicCopy, priceCopy, STAGE_NAMES, normalizeRules, countFlags,
} from "../engine.js";
import { newWorld, sampleWorld } from "../world.js";

boot(async (data) => {
  let rules = { where: "ownable", supply: "steady", access: "some", pop: "circle", visibility: "hidden", takeable: "no", scale: "human", reach: "open", branches: "tiered", cost: "priced", awaken: "practice", spread: "stratified" };
  let turning = { priceBend: "public", beliefBend: "corrected", ethicBend: "pragmatic" };
  let openId = null;
  const all = () => ({ ...rules, ...turning });
  const bend = (key) => data.turning.bends.find((b) => b.key === key);
  const R = (id) => data.responses.responses.find((r) => r.id === id);

  const picker = mountRulePicker($("#controls"), { data, get: () => rules, set: (r) => { rules = r; render(); }, highlight: drivers });

  function drivers() {
    const d = {};
    if (openId) score(R(openId), all()).hits.forEach((r) => Object.keys(r.when).forEach((k) => { d[k] = true; }));
    return d;
  }

  /* response grid is built once */
  const rg = $("#respGroups");
  for (const g of data.responses.groups) {
    const grid = h("div", { class: "resp-grid" }, g.ids.map((id) => h("button", {
      type: "button", class: "resp", id: "resp-" + id, "aria-pressed": "false",
      onclick: () => { openId = openId === id ? null : id; render(); if (openId) $("#detail").scrollIntoView({ block: "nearest" }); },
    }, h("h5", {}, R(id).name), h("p", {}, R(id).line))));
    rg.append(h("div", { class: "resp-group" }, h("div", { class: "mono-label resp-group-label" }, g.label), grid));
  }
  $("#detailClose").addEventListener("click", () => { openId = null; render(); });

  function applyRoute(rule) {
    const w = { ...rules, ...turning };
    for (const k of Object.keys(rule.when)) if (!rule.when[k].includes(w[k])) w[k] = rule.when[k][0];
    const nr = {}, nt = {};
    for (const k of Object.keys(w)) (k.endsWith("Bend") ? nt : nr)[k] = w[k];
    if (rule.when.pop) nr.access = nr.pop === "all" ? "all" : "some";
    rules = normalizeRules(nr); turning = nt; render();
  }
  const needs = (rule) => Object.keys(rule.when).map((k) => {
    const label = k.endsWith("Bend") ? bend(k).label : ruleOf(data, k).label;
    const vals = rule.when[k].map((v) => k.endsWith("Bend") ? bend(k).options.find((o) => o.value === v).label : optLabel(data, k, v));
    return label + ": " + vals.join(" or ");
  }).join(" \u00b7 ");

  function turnCard(key, title, desc, notes, labels, drv) {
    const opts = bend(key).options.map((o) => {
      const active = turning[key] === o.value;
      return h("button", { type: "button", class: "opt" + (active ? " active" : "") + (active && drv[key] ? " driver" : ""), "aria-pressed": String(active), onclick: () => { turning = { ...turning, [key]: o.value }; render(); } }, labels?.[o.value] || o.label);
    });
    const note = notes ? notes[turning[key]] : bend(key).options.find((o) => o.value === turning[key]).description;
    return h("div", { class: "turn-card" }, h("div", { class: "mono-label" }, "\u25c6 Turning point"), h("h4", {}, title), h("p", { class: "turn-desc" }, desc), h("div", { class: "opts" }, opts), h("p", { class: "axis-note" }, note));
  }

  function trackHtml(s) {
    const stages = STAGE_NAMES;
    const row = (label, before, after, turnAt, na) => "<tr><th>" + label + "</th>" + stages.map((_, i) => {
      if (na) return `<td class="na">${na}</td>`;
      return i < turnAt ? `<td class="before">${before}</td>` : i === turnAt ? `<td class="turn">${after}</td>` : `<td class="after">${after}</td>`;
    }).join("") + "</tr>";
    const bs = beliefStart(s) === "feared" ? "Feared" : "Underestimated";
    const ethicAfter = bend("ethicBend").options.find((o) => o.value === turning.ethicBend).label.replace(" wins", "");
    return "<thead><tr><th></th>" + stages.map((x) => `<th>${x}</th>`).join("") + "</tr></thead><tbody>" +
      row("Price", "Unknown", turning.priceBend === "public" ? "Known" : "Secret", priceStage(s), s.cost === "free" ? "No price" : null) +
      row("Belief", bs, turning.beliefBend === "corrected" ? "Accurate" : bs, 2) +
      row("Ethic", "Unformed", ethicAfter, ethicStage(s)) + "</tbody>";
  }

  const lead = (x) => (x.lead ? `<strong>${esc(x.lead)}</strong> ` : "") + esc(x.text);

  function render() {
    const s = all();
    const drv = drivers();
    picker.repaint();
    renderDonePanel($("#donePanel"), rules, data);
    $("#track").innerHTML = trackHtml(s);

    $("#onsets").innerHTML = shownArrivals(s, data.arrivals).map((o) =>
      `<div class="card"><h4>${esc(o.name)}</h4><p>${esc(o.desc)}</p><div class="why"><span>Because</span>${esc(o.reasons.join(" "))}</div></div>`).join("") ||
      '<div class="card"><h4>A quiet arrival</h4><p>Nothing in these rules forces a dramatic start. Magic arrives gradually, and the world adjusts without a single defining event.</p></div>';

    const t1 = $("#turns-1"), t2 = $("#turns-2");
    t1.replaceChildren(); t2.replaceChildren();
    const slot = (n) => (n === 1 ? t1 : t2);
    const ps = priceStage(s);
    if (ps) slot(ps).append(turnCard("priceBend", priceCopy.title, priceCopy.desc, null, null, drv));
    const ec = ethicCopy(s);
    slot(ethicStage(s)).append(turnCard("ethicBend", ec.title, ec.desc, null, null, drv));
    const bc = beliefCopy(s);
    t2.append(turnCard("beliefBend", bc.title, bc.desc, bc.notes, bc.labels, drv));

    $("#scramble").innerHTML = scrambleItems(s).map((t) => `<li>${esc(t)}</li>`).join("");
    $("#rises").innerHTML = risesItems(s).map((x) => `<p>${lead(x)}</p>`).join("");

    const scores = responseScores(s, data.responses);
    for (const r of data.responses.responses) {
      const el = $("#resp-" + r.id);
      el.classList.remove("strong", "possible", "unlikely", "selected");
      el.classList.add(tier(scores[r.id].score));
      if (openId === r.id) el.classList.add("selected");
      el.setAttribute("aria-pressed", String(openId === r.id));
    }
    const strong = strongResponses(scores);
    const fits = $("#fitsLine");
    if (strong.length) fits.innerHTML = "Strongest fits: " + strong.map((id) => `<strong>${esc(R(id).name)}</strong>`).join(", ") + ".";
    else {
      const best = Object.keys(scores).sort((a, b) => scores[b].score - scores[a].score)[0];
      fits.innerHTML = scores[best].score > 0 ? `No strong fit. The closest is <strong>${esc(R(best).name)}</strong>.` : "Nothing points strongly anywhere yet.";
    }

    const st = stability(s, scores, data.responses);
    $("#stability").innerHTML =
      `<p class="eq">${st.eq ? "Stability looks like <strong>" + st.eq.names.map(esc).join("</strong> alongside <strong>") + "</strong>." : "No single order dominates, so stability is a patchwork of local arrangements."}</p>` +
      '<div class="mono-label">Fault lines</div>' +
      (st.faults.length ? '<ul class="plain">' + st.faults.map((f) => `<li>${lead(f)}</li>`).join("") + "</ul>" : `<p>${esc(st.none)}</p>`);

    const d = $("#detail");
    if (!openId) { d.hidden = true; return; }
    d.hidden = false;
    const item = R(openId);
    $("#detailTitle").textContent = item.name;
    $("#detailDesc").textContent = item.desc;
    const ul = $("#detailRoutes"); ul.replaceChildren();
    item.rules.slice().sort((a, b) => b.pts - a.pts).forEach((r) => {
      const on = matches(r, s);
      ul.append(h("li", { class: "route" + (on ? " on" : "") }, h("span", { class: "route-dot" }),
        h("div", { class: "route-text" }, r.reason, h("span", { class: "route-needs" }, needs(r) + " \u00b7 weight " + r.pts)),
        on ? h("span", { class: "route-state" }, "Active") : h("button", { type: "button", class: "route-apply", onclick: () => applyRoute(r) }, "Take this route")));
    });
  }

  $("#shuffle").addEventListener("click", () => {
    const next = {};
    for (const r of data.rules.rules) if (r.key !== "pop") next[r.key] = r.options[Math.floor(Math.random() * r.options.length)].value;
    if (next.access === "some") next.pop = ["one", "circle", "many"][Math.floor(Math.random() * 3)];
    rules = normalizeRules(next);
    for (const b of data.turning.bends) turning[b.key] = b.options[Math.floor(Math.random() * b.options.length)].value;
    render();
  });
  $("#loadSample").addEventListener("click", () => { const w = sampleWorld(data); rules = { ...w.rules }; turning = { ...w.turning }; render(); });
  $("#toBuild").addEventListener("click", async () => {
    const w = newWorld(); w.rules = { ...rules }; w.turning = { ...turning };
    const saved = await getStore().save(w);
    location.href = url("build/?id=" + encodeURIComponent(saved.id) + "&step=1");
  });

  const c = countFlags(data.rules, data.narratives.stories);
  $("#flagStat").textContent = `${c.done.toLocaleString()} of the ${c.total.toLocaleString()} rule sets are flagged as already done, and ${c.close.toLocaleString()} more as close.`;
  render();
});
