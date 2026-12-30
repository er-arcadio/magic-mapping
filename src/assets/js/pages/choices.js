// Choices pages: prose fragments, the settings calculator, the example school and the pager.
import { boot, fillFragments, getStore, h, mountPager, realityMode, $, esc, url, CHOICES } from "../ui.js";
import { analyze, defaultSettings, fmt } from "../domains.js";
import { levelAt } from "../laws.js";
import { sampleWorld } from "../world.js";

const cell = (x) => `<td class="n">${esc(x)}</td>`;

function calculator(D) {
  const st = defaultSettings();
  const bind = (id, key, options) => {
    const s = $("#" + id);
    s.replaceChildren(...options.map(([v, t]) => h("option", { value: v }, t)));
    s.value = st[key];
    s.addEventListener("change", () => { st[key] = s.value; render(); });
  };
  bind("tRewind", "rewind", Object.entries(D.rewind).map(([k, v]) => [k, v.t]));
  bind("tLife", "lifeReach", Object.entries(D.lifeReach).map(([k, v]) => [k, v.t]));
  bind("tSpeed", "speed", D.speeds.map((s) => [s.id, s.label]));
  const practice = $("#tYears");
  practice.value = D.averageLifetime;
  practice.addEventListener("input", render);
  $("#tuneReset").addEventListener("click", () => {
    Object.assign(st, defaultSettings());
    $("#tRewind").value = st.rewind; $("#tLife").value = st.lifeReach; $("#tSpeed").value = st.speed; practice.value = D.averageLifetime;
    render();
  });
  document.addEventListener("mm-reality", render);
  function render() {
    st.reality = realityMode();
    const a = analyze(D, st);
    const y = Math.max(0, Number(practice.value) || 0);
    $("#yearsTable tbody").innerHTML = a.rankRows.map((d) => `<tr><td><strong>${esc(d.n)}</strong>${d.outside ? " (outside physics)" : ""}</td>${d.c.map((x) => cell(fmt(x))).join("")}<td>${esc(levelAt(y, d.tot))}</td></tr>`).join("");
    $("#tRewindNote").textContent = D.rewind[st.rewind].note;
    $("#tLifeNote").textContent = D.lifeReach[st.lifeReach].note;
    $("#tuneSummary").textContent = [a.summary, ...a.notes].join(" ");
    $("#useInBuilder").href = url(`build/?new=domains&reality=${st.reality}&rewind=${st.rewind}&life=${st.lifeReach}&speed=${encodeURIComponent(st.speed)}`);
  }
  render();
}

function exampleWorld(D, data) {
  const sample = sampleWorld(data);
  const a = analyze(D, sample.domains);
  const set = (id, t) => { $("#" + id).textContent = t; };
  $("#colorTable tbody").innerHTML = a.rankRows.map((d) => `<tr><td><strong>${esc(d.n)}</strong></td><td><span class="dot" style="background:${d.hex}"></span>${esc(d.col)}</td></tr>`).join("");
  $("#yearsTable tbody").innerHTML = a.rankRows.map((d) => `<tr><td><strong>${esc(d.n)}</strong></td>${d.c.map((x) => cell(fmt(x))).join("")}</tr>`).join("");
  $("#schoolTable tbody").innerHTML = a.schoolRows.map((d) => `<tr><td><strong>${esc(d.n)}</strong>${d.selected ? " (selected)" : ""}</td>${cell(d.reach)}${cell(d.selected ? "Up to " + d.years : d.years)}${cell(d.share)}<td>${d.selected ? "Up to " : ""}${esc(d.level)}</td></tr>`).join("");
  for (const k of ["schoolRestricted", "gradWand", "schoolGap", "brYears", "spreadYears"]) set(k, a[k]);
  for (const [id, x] of [["rwRow", a.rewind], ["lfRow", a.life], ["spRow", a.speed]]) $("#" + id).replaceChildren(h("strong", {}, x.title + ". "), x.row);
  $("#traceBtn").addEventListener("click", async () => {
    $("#traceBtn").disabled = true;
    const w = await getStore().save(sample);
    location.href = url("world/?id=" + encodeURIComponent(w.id));
  });
}

boot(async (data) => {
  await fillFragments();
  if ($("#tRewind")) calculator(data.domains);
  if ($("#traceBtn")) exampleWorld(data.domains, data);
  mountPager(CHOICES, ["build/", "Build a world"]);
});
