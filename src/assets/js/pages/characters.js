// Famous characters placed on the seven domains, filtered by domain.
import { boot, h, $ } from "../ui.js";
import { characterTable } from "../components.js";

boot(async (data) => {
  const { characters, disclaimer } = data.characters;
  $("#disclaimer").textContent = disclaimer;
  const pick = $("#domainPick");
  pick.append(h("option", { value: "" }, "All seven domains"), ...data.domains.domains.map((d) => h("option", { value: d.name }, d.name)));
  const paint = () => {
    const list = characters.filter((c) => !pick.value || c.domains.some((d) => d.domain === pick.value));
    $("#cast").replaceChildren(characterTable(list));
    $("#count").textContent = `${list.length} of ${characters.length} characters`;
  };
  pick.addEventListener("change", paint);
  paint();
});
