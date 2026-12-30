import { boot, h, $, url, getStore, download, slugName, notice, esc } from "../ui.js";
import { mountRulePicker } from "../rulepicker.js";
import { renderDonePanel } from "../components.js";
import { newWorld, sampleWorld, parseImport, exportJSON, syncPrompts, uuid } from "../world.js";
import { beliefStart, priceStage, ethicStage, STAGE_NAMES, turningApplies, beliefCopy, ethicCopy, priceCopy } from "../engine.js";
import { analyze, fmt, spreadFor } from "../domains.js";
import { buildReport } from "../report.js";
import { renderReport } from "../reportview.js";

const STEPS = ["Basics", "Rules", "Turning points", "Domain choices", "Tools and institutions", "Open questions", "Review"];

boot(async (data) => {
  const root = $("#buildRoot");
  const store = getStore();
  const params = new URLSearchParams(location.search);

  /* a world started from the Domains page */
  if (params.get("new") === "domains") {
    const w = newWorld();
    w.domains = { enabled: true, reality: params.get("reality") === "suspend" ? "suspend" : "keep", rewind: params.get("rewind") === "fwd" ? "fwd" : "back", lifeReach: params.get("life") === "sight" ? "sight" : "contact", speed: params.get("speed") || "1" };
    if (!data.domains.speeds.some((s) => s.id === w.domains.speed)) w.domains.speed = "1";
    w.rules.spread = spreadFor(data.domains, w.domains);
    const saved = await store.save(w);
    history.replaceState(null, "", url("build/?id=" + encodeURIComponent(saved.id) + "&step=4"));
    return edit(saved);
  }
  const id = params.get("id");
  if (id) {
    const w = await store.get(id);
    if (w) return edit(w);
  }
  list();

  /* ============ My worlds ============ */
  async function list() {
    root.replaceChildren();
    const worlds = await store.list();
    const importInput = h("input", { type: "file", accept: "application/json,.json", hidden: true, id: "importFile" });
    const msg = h("div", { "aria-live": "polite" });
    importInput.addEventListener("change", async () => {
      const f = importInput.files[0]; if (!f) return;
      try {
        const w = parseImport(await f.text(), data);
        const exists = await store.get(w.id);
        if (exists) w.id = uuid();
        const saved = await store.save(w);
        location.href = url("build/?id=" + encodeURIComponent(saved.id) + "&step=7");
      } catch (e) { msg.replaceChildren(notice(e.message, "error")); }
      importInput.value = "";
    });
    root.append(
      h("header", { class: "page" }, h("div", { class: "kicker" }, "Build"), h("h1", {}, "Build a world"),
        h("p", { class: "lede" }, "A short survey in seven steps. Your answers save after every change. Leave any rule undecided if you are not sure yet.")),
      store.notice ? notice(store.notice, "warn") : null,
      h("div", { class: "preset-row", id: "saved" },
        h("button", { class: "solid-btn", type: "button", onclick: async () => { const w = await store.save(newWorld()); location.href = url("build/?id=" + encodeURIComponent(w.id) + "&step=1"); } }, "New world"),
        h("button", { class: "ghost-btn", type: "button", onclick: () => importInput.click() }, "Import a file"),
        importInput),
      msg,
      h("h2", { class: "sub" }, "My worlds"),
    );
    if (!worlds.length) {
      root.append(h("div", { class: "card" }, h("p", {}, "No worlds yet in this browser."),
        h("button", { class: "ghost-btn", type: "button", onclick: async () => { const w = await store.save(sampleWorld(data)); location.href = url("world/?id=" + encodeURIComponent(w.id)); } }, "Add the sample: The Seven Domains world")));
      return;
    }
    const ul = h("ul", { class: "world-list" });
    for (const s of worlds) {
      ul.append(h("li", {},
        h("div", { class: "world-name" }, h("a", { href: url("build/?id=" + encodeURIComponent(s.id) + "&step=1") }, h("strong", {}, s.name || "Untitled world")), h("span", { class: "small-note" }, [s.author ? "By " + s.author + " \u00b7 " : "", "Saved " + new Date(s.updatedAt).toLocaleString()])),
        h("div", { class: "world-actions" },
          h("a", { class: "ghost-btn", href: url("build/?id=" + encodeURIComponent(s.id) + "&step=1") }, "Edit"),
          h("a", { class: "ghost-btn", href: url("world/?id=" + encodeURIComponent(s.id)) }, "Sheet"),
          h("button", { class: "ghost-btn", type: "button", onclick: async () => { const w = await store.get(s.id); w.id = uuid(); w.name = (w.name || "Untitled world") + " (copy)"; w.createdAt = undefined; await store.save(w); list(); } }, "Duplicate"),
          h("button", { class: "ghost-btn", type: "button", onclick: async () => { const n = window.prompt("Rename this world", s.name || ""); if (n === null) return; const w = await store.get(s.id); w.name = n.trim(); await store.save(w); list(); } }, "Rename"),
          h("button", { class: "ghost-btn", type: "button", onclick: async () => { const w = await store.get(s.id); download(slugName(w.name) + ".json", exportJSON(w), "application/json"); } }, "Export"),
          h("button", { class: "ghost-btn danger", type: "button", onclick: async () => { if (window.confirm(`Delete \u201c${s.name || "Untitled world"}\u201d? This cannot be undone. Export it first if you may want it back.`)) { await store.remove(s.id); list(); } } }, "Delete"))));
    }
    root.append(ul,
      h("p", { class: "small-note" }, "Worlds live in this browser only. Export a file to back one up or move it to another device."),
      worlds.some((w) => w.id === "sample-seven-domains") ? null : h("button", { class: "ghost-btn", type: "button", onclick: async () => { const w = await store.save(sampleWorld(data)); location.href = url("world/?id=" + encodeURIComponent(w.id)); } }, "Add the sample: The Seven Domains world"));
  }

  /* ============ Editor ============ */
  function edit(world) {
    let step = Math.min(7, Math.max(1, parseInt(params.get("step") || "1", 10) || 1));
    let timer;
    const save = () => { clearTimeout(timer); timer = setTimeout(async () => { await store.save(world); stamp(); }, 150); };
    const saveNow = async () => { clearTimeout(timer); const w = await store.save(world); world.updatedAt = w.updatedAt; stamp(); };
    const savedEl = h("span", { class: "small-note", "aria-live": "polite" });
    const stamp = () => { savedEl.textContent = store.persistent ? "Saved in this browser" : "Kept in memory for this tab only"; };

    const changed = () => { world.openQuestions = syncPrompts(world, data); save(); };
    const ensureSpread = () => { if (world.domains.enabled) world.rules.spread = spreadFor(data.domains, world.domains); };

    function paint() {
      document.title = (world.name || "New world") + " \u00b7 Build \u00b7 Magic Mapping";
      history.replaceState(null, "", url("build/?id=" + encodeURIComponent(world.id) + "&step=" + step));
      root.replaceChildren();
      const nav = h("ol", { class: "steps", "aria-label": "Steps" }, STEPS.map((label, i) => h("li", {}, h("button", {
        type: "button", class: "step" + (i + 1 === step ? " current" : "") + (i + 1 < step ? " done" : ""), "aria-current": i + 1 === step ? "step" : null,
        onclick: () => { step = i + 1; paint(); },
      }, h("span", { class: "n" }, String(i + 1)), h("span", { class: "t" }, label)))));
      const progress = h("div", { class: "progress", role: "progressbar", "aria-valuemin": "1", "aria-valuemax": "7", "aria-valuenow": String(step), "aria-label": "Progress" }, h("div", { style: `width:${(step / 7) * 100}%` }));
      const body = h("section", { class: "step-body", "aria-labelledby": "stepTitle" }, h("h2", { id: "stepTitle" }, `Step ${step} of 7: ${STEPS[step - 1]}`));
      [null, basics, rulesStep, turningStep, domainStep, toolsStep, questionsStep, reviewStep][step](body);
      const back = h("button", { class: "ghost-btn", type: "button", disabled: step === 1, onclick: () => { step--; paint(); window.scrollTo(0, 0); } }, "\u2190 Back");
      const next = step < 7 ? h("button", { class: "solid-btn", type: "button", onclick: () => { step++; paint(); window.scrollTo(0, 0); } }, `Next: ${STEPS[step]} \u2192`) : h("a", { class: "solid-btn", href: url("world/?id=" + encodeURIComponent(world.id)) }, "Open the printable sheet");
      root.append(
        h("p", { class: "small-note crumbs" }, h("a", { href: url("build/") }, "\u2190 My worlds"), " \u00b7 ", savedEl),
        store.notice ? notice(store.notice, "warn") : null,
        nav, progress, body, h("div", { class: "step-nav" }, back, next));
      stamp();
    }

    /* ---- 1 basics ---- */
    function field(label, el, hint) { return h("label", { class: "field" }, h("span", { class: "mono-label" }, label), el, hint ? h("span", { class: "small-note" }, hint) : null); }
    function basics(b) {
      const name = h("input", { type: "text", value: world.name, maxlength: "120", autocomplete: "off" });
      const author = h("input", { type: "text", value: world.author, maxlength: "120", autocomplete: "name" });
      const premise = h("textarea", { rows: "3", maxlength: "400" }, world.premise);
      name.addEventListener("input", () => { world.name = name.value; save(); });
      author.addEventListener("input", () => { world.author = author.value; save(); });
      premise.addEventListener("input", () => { world.premise = premise.value; save(); });
      b.append(h("p", { class: "section-intro" }, "Three lines to start. You can change them any time."),
        field("World name", name), field("Author", author), field("Premise, in one sentence", premise, "What does magic look like in this world, and what does it do to people?"));
    }

    /* ---- 2 rules ---- */
    function rulesStep(b) {
      const done = h("div", { class: "done-panel", "aria-live": "polite" });
      const box = h("div", { class: "controls" });
      b.append(h("p", { class: "section-intro" }, "Twelve questions, in four groups. Each option explains itself. Anything you leave undecided is left out of scoring and comparison, and shows as a blank box on the printed sheet."),
        world.domains.enabled ? notice(`Your domain choices set Skill spread to \u201c${world.rules.spread === "even" ? "Evens out" : "Stratifies"}\u201d from the mastery speed. You can still change it here, and changing the domain settings sets it again.`) : null,
        h("div", { class: "explorer" }, box, h("div", { class: "output" }, done)));
      mountRulePicker(box, { data, allowUnset: true, get: () => world.rules, set: (r) => { world.rules = r; changed(); renderDonePanel(done, world.rules, data); } });
      renderDonePanel(done, world.rules, data);
    }

    /* ---- 3 turning points ---- */
    function turningStep(b) {
      const s = { ...world.rules, ...world.turning };
      const bs = beliefStart(world.rules);
      const stage = (n) => STAGE_NAMES[n];
      b.append(h("p", { class: "section-intro" }, "Three states change during the story. The rules set when each one turns. You choose which way it bends."));
      const derived = h("div", { class: "card" }, h("div", { class: "mono-label" }, "Worked out from your rules (read-only)"),
        h("ul", { class: "plain" },
          h("li", {}, "Belief starts ", h("strong", {}, bs === "feared" ? "Feared" : bs === "underestimated" ? "Underestimated" : "undecided"), ". It is tested in Sorting."),
          h("li", {}, "Ethic turns in ", h("strong", {}, world.rules.awaken === undefined && world.rules.scale === undefined ? "Sorting (until Awakening or Scale is chosen)" : stage(ethicStage(world.rules))), "."),
          h("li", {}, world.rules.cost === "priced" ? ["Price turns in ", h("strong", {}, stage(priceStage(world.rules))), "."] : world.rules.cost === "free" ? "Price does not apply, because magic is free." : "Price applies only if Cost is priced. Cost is undecided.")));
      b.append(derived);
      const bend = (key, title, desc, notes, labels) => {
        const bd = data.turning.bends.find((x) => x.key === key);
        const note = h("p", { class: "axis-note" }, notes ? notes[world.turning[key]] : bd.options.find((o) => o.value === world.turning[key]).description);
        const opts = h("div", { class: "opts" }, bd.options.map((o) => h("button", {
          type: "button", class: "opt" + (world.turning[key] === o.value ? " active" : ""), "aria-pressed": String(world.turning[key] === o.value),
          onclick: () => { world.turning[key] = o.value; save(); paint(); },
        }, labels?.[o.value] || o.label)));
        return h("div", { class: "turn-card" }, h("div", { class: "mono-label" }, "\u25c6 Turning point"), h("h4", {}, title), h("p", { class: "turn-desc" }, desc), opts, note);
      };
      if (turningApplies("priceBend", world.rules)) b.append(bend("priceBend", priceCopy.title, priceCopy.desc));
      const bc = beliefCopy(world.rules), ec = ethicCopy(world.rules);
      b.append(bend("beliefBend", bc.title, bc.desc, bc.notes, bc.labels), bend("ethicBend", ec.title, ec.desc));
    }

    /* ---- 4 domains ---- */
    function domainStep(b) {
      const D = data.domains;
      const on = h("input", { type: "checkbox", id: "domOn", checked: world.domains.enabled });
      on.addEventListener("change", () => { world.domains.enabled = on.checked; ensureSpread(); save(); paint(); });
      b.append(
        h("p", { class: "section-intro" }, "Optional. The seven domains and their order are general laws. Which version of Life and Time your world uses, and how fast people learn, are yours to choose."),
        h("label", { class: "check" }, on, h("span", {}, "Set domain choices for this world")),
        h("p", { class: "small-note" }, "Off by default. Leaving it off changes nothing else in the survey."));
      if (!world.domains.enabled) {
        b.append(h("div", { class: "preset-row" }, h("button", { class: "ghost-btn", type: "button", onclick: () => { step = 5; paint(); window.scrollTo(0, 0); } }, "Skip this step"), h("a", { class: "ghost-btn", href: url("laws/") }, "Read the laws")));
        return;
      }
      const sel = (key, map, label) => {
        const s = h("select", { id: "dom-" + key }, Object.keys(map).map((k) => h("option", { value: k, selected: world.domains[key] === k }, map[k].t)));
        s.addEventListener("change", () => { world.domains[key] = s.value; ensureSpread(); save(); paintTables(); });
        return h("label", { class: "field" }, h("span", { class: "mono-label" }, label), s, h("span", { class: "small-note", id: "note-" + key }));
      };
      const speed = h("select", { id: "dom-speed" }, D.speeds.map((x) => h("option", { value: x.id, selected: world.domains.speed === x.id }, x.label)));
      speed.addEventListener("change", () => { world.domains.speed = speed.value; ensureSpread(); save(); paintTables(); });
      const tables = h("div", { id: "domTables", "aria-live": "polite" });
      b.append(h("div", { class: "tune" }, sel("reality", D.realityModes, "Physics"), sel("rewind", D.rewind, "Time: can it rewind?"), sel("lifeReach", D.lifeReach, "Life: how does it reach?"), h("label", { class: "field" }, h("span", { class: "mono-label" }, "Mastery speed multiplier"), speed, h("span", { class: "small-note" }, "Multiplies the years each domain takes to master. The first step never takes less than one day."))), tables,
        h("p", { class: "small-note" }, h("a", { href: url("laws/timelines.html") }, "Timelines at the general rate"), " \u00b7 ", h("a", { href: url("choices/") }, "What a story chooses")));
      function paintTables() {
        const a = analyze(D, world.domains);
        $("#note-reality", b).textContent = a.reality.note;
        $("#note-rewind", b).textContent = D.rewind[world.domains.rewind].note;
        $("#note-lifeReach", b).textContent = D.lifeReach[world.domains.lifeReach].note;
        tables.replaceChildren(
          h("p", {}, h("strong", {}, a.summary)),
          h("div", { class: "tbl" }, h("table", { class: "ref mid" },
            h("thead", {}, h("tr", {}, ["Place", "Domain", "Intermediate", "Advanced", "Expert", "Master"].map((t, i) => h("th", { class: i > 1 ? "n" : null }, t)))),
            h("tbody", {}, a.rankRows.map((d) => h("tr", {}, h("td", {}, d.rank), h("td", {}, h("strong", {}, d.n), d.outside ? " (outside physics)" : ""), d.c.map((y) => h("td", { class: "n" }, fmt(y)))))))),
          ...a.notes.map((t) => h("p", { class: "small-note" }, t)),
          h("p", { class: "small-note" }, "Skill spread is set to ", h("strong", {}, a.spread === "even" ? "Evens out" : "Stratifies"), a.spread === "even" ? " because Reality takes under a year." : " because Reality takes a year or more."));
      }
      paintTables();
    }

    /* ---- 5 tools and institutions ---- */
    function toolsStep(b) {
      const tools = h("textarea", { rows: "6", maxlength: "5000" }, world.tools);
      const inst = h("textarea", { rows: "6", maxlength: "5000" }, world.institutions);
      tools.addEventListener("input", () => { world.tools = tools.value; save(); });
      inst.addEventListener("input", () => { world.institutions = inst.value; save(); });
      b.append(h("p", { class: "section-intro" }, "Optional free text. These go on the sheet exactly as you write them. They are not scored."),
        field("Tools", tools, "Wands, potions, enchanted items, anything people use to cast."),
        field("Institutions", inst, "Schools, guilds, wardens, churches, anything else the sheet should record."));
    }

    /* ---- 6 open questions ---- */
    function questionsStep(b) {
      world.openQuestions = syncPrompts(world, data);
      const ul = h("ul", { class: "q-list" });
      const draw = () => {
        ul.replaceChildren(...world.openQuestions.map((q, i) => {
          const input = h("input", { type: "text", value: q, "aria-label": "Question " + (i + 1), maxlength: "400" });
          input.addEventListener("input", () => { world.openQuestions[i] = input.value; save(); });
          return h("li", {}, input, h("button", { class: "ghost-btn", type: "button", "aria-label": "Remove question " + (i + 1), onclick: () => { world.openQuestions.splice(i, 1); save(); draw(); } }, "Remove"));
        }));
      };
      const add = h("input", { type: "text", id: "newQ", placeholder: "Add a question", maxlength: "400" });
      const addBtn = h("button", { class: "solid-btn", type: "button", onclick: () => { if (add.value.trim()) { world.openQuestions.push(add.value.trim()); add.value = ""; save(); draw(); } } }, "Add");
      add.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); addBtn.click(); } });
      const notes = h("textarea", { rows: "5", maxlength: "5000" }, world.notes);
      notes.addEventListener("input", () => { world.notes = notes.value; save(); });
      draw();
      b.append(h("p", { class: "section-intro" }, "A list of things you have not decided. It starts with a prompt for every rule you left undecided, and you can edit or remove any of them."),
        ul, h("div", { class: "add-row" }, add, addBtn), field("Notes", notes, "Anything that does not fit elsewhere."));
    }

    /* ---- 7 review ---- */
    function reviewStep(b) {
      const report = buildReport(world, data);
      b.append(h("p", { class: "section-intro" }, "This is the whole result. The printable sheet has the same content with the print layout."),
        h("div", { class: "preset-row" },
          h("a", { class: "solid-btn", href: url("world/?id=" + encodeURIComponent(world.id)) }, "Open the printable sheet"),
          h("button", { class: "ghost-btn", type: "button", onclick: () => download(slugName(world.name) + ".json", exportJSON(world), "application/json") }, "Export JSON")),
        renderReport(report));
    }

    saveNow();
    paint();
  }
});
