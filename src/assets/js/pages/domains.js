import { boot, fillFragments, h, $, esc, url, getStore } from "../ui.js";
import { analyze, defaultSettings, fmt } from "../domains.js";
import { newWorld } from "../world.js";

boot(async (data) => {
  await fillFragments();
  const D = data.domains;
  let st = defaultSettings();
  const set = (id, html) => { const e = document.getElementById(id); if (e) e.innerHTML = html; };
  const td = (x) => `<td class="n">${x}</td>`;

  const fill = (id, map, key) => {
    const s = document.getElementById(id);
    s.replaceChildren(...Object.keys(map).map((k) => h("option", { value: k }, map[k].t)));
    s.value = st[key];
    s.addEventListener("change", () => { st[key] = s.value; render(); });
  };
  fill("tRewind", D.rewind, "rewind");
  fill("tLife", D.lifeReach, "lifeReach");
  const sp = document.getElementById("tSpeed");
  sp.replaceChildren(...D.speeds.map((s) => h("option", { value: s.id }, s.label)));
  sp.value = st.speed;
  sp.addEventListener("change", () => { st.speed = sp.value; render(); });
  document.getElementById("tuneReset").addEventListener("click", () => {
    st = defaultSettings();
    $("#tRewind").value = st.rewind; $("#tLife").value = st.lifeReach; $("#tSpeed").value = st.speed; render();
  });

  function render() {
    const a = analyze(D, st);
    $("#domTable tbody").innerHTML = a.rankRows.map((d) =>
      `<tr><td class="n">${d.rank}</td><td><strong>${d.n}</strong></td>${td(d.pct + "%")}<td><span class="dot" style="background:${d.hex}"></span>${esc(d.col)}</td><td><span class="hex">${d.hex}</span></td><td>${esc(d.gov)}</td></tr>`).join("");
    const adj = $("#adjNote"); adj.hidden = !a.notes.length; adj.textContent = a.notes.join(" ");
    set("yearsIntro", esc(a.yearsIntro));
    $("#yearsTable tbody").innerHTML = a.yearsRows.map((d) => `<tr><td><strong>${d.n}</strong></td>${td(d.pct + "%")}${d.stg.map((x) => td(fmt(x))).join("")}${td(fmt(d.tot))}</tr>`).join("");
    $("#cumTable tbody").innerHTML = a.cumRows.map((d) => `<tr><td><strong>${d.n}</strong></td>${d.c.map((x) => td(fmt(x))).join("")}</tr>`).join("");
    set("yearsAges", esc(a.yearsAges));
    set("schoolRestricted", esc(a.schoolRestricted));
    set("gradWand", esc(a.gradWand));
    $("#schoolTable tbody").innerHTML = a.schoolRows.map((d) => `<tr><td><strong>${d.n}</strong>${d.selected ? " (selected)" : ""}</td>${td(d.reach)}${td(d.years)}${td(d.share)}<td>${esc(d.level)}</td></tr>`).join("");
    set("schoolGap", esc(a.schoolGap));
    set("brYears", esc(a.brYears));
    set("spreadYears", esc(a.spreadYears));
    set("rwRow", `<strong>${esc(a.rewind.title)}.</strong> ${esc(a.rewind.row)}`);
    set("lfRow", `<strong>${esc(a.life.title)}.</strong> ${esc(a.life.row)}`);
    set("spRow", `<strong>${esc(a.speed.title)}.</strong> ${esc(a.speed.row)}`);
    set("tRewindNote", esc(D.rewind[st.rewind].note));
    set("tLifeNote", esc(D.lifeReach[st.lifeReach].note));
    set("tuneSummary", esc(a.summary));
    $("#useInBuilder").href = url("build/?new=domains&rewind=" + st.rewind + "&life=" + st.lifeReach + "&speed=" + encodeURIComponent(st.speed));
  }
  $("#traceBtn").addEventListener("click", () => {
    $("#traceBtn").disabled = true;
    getStore().save(Object.assign(newWorld(), {
      name: "Seven Domains world (traced)", rules: { ...D.preset, spread: analyze(D, st).spread, pop: "all" },
      domains: { enabled: true, rewind: st.rewind, lifeReach: st.lifeReach, speed: st.speed },
    })).then((w) => { location.href = url("world/?id=" + encodeURIComponent(w.id)); });
  });
  render();
});
