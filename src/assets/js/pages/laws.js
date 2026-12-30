// Laws pages: prose fragments, the domain table and the pager.
import { boot, esc, fillFragments, mountPager, $, LAWS } from "../ui.js";

boot(async (data) => {
  await fillFragments();
  const t = $("#domainTable tbody");
  if (t) {
    t.innerHTML = data.domains.domains.map((d, i) =>
      `<tr><td class="n">${i + 1}</td><td><a href="${d.name.toLowerCase()}.html"><strong>${esc(d.name)}</strong></a></td><td>${esc(d.governs)}</td></tr>`).join("");
  }
  mountPager(LAWS, ["choices/", "What a story chooses"]);
});
