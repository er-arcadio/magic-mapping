// Laws pages: prose fragments, the domain table and the pager.
import { boot, esc, fillFragments, mountPager, realityMode, $, LAWS } from "../ui.js";
import { build, defaultSettings, fmt } from "../domains.js";

boot(async (data) => {
  await fillFragments();
  const t = $("#domainTable tbody");
  if (t) {
    const paint = () => {
      const list = build(data.domains, { ...defaultSettings(), reality: realityMode() });
      t.innerHTML = list.map((d) =>
        `<tr><td class="n">${d.rank}</td><td><a href="${d.n.toLowerCase()}.html"><strong>${esc(d.n)}</strong></a></td><td>${esc(d.gov)}</td><td class="n">${fmt(d.tot)}${d.tag === "outside physics" ? "*" : d.tag ? "†" : ""}</td></tr>`).join("");
      $("#domainNote").textContent = realityMode() === "keep" ? "* Outside physics, so its years are the suspended figure. † Going back in time is theoretical. Forward-only Time takes 102.5 yr." : "Years are for Life by touch and Time in all directions, the defaults.";
    };
    document.addEventListener("mm-reality", paint);
    paint();
  }
  mountPager(LAWS, ["choices/", "What a story chooses"]);
});
