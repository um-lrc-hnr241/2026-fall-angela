// Live filter for the alphabetical source archive.
(() => {
  const input = document.querySelector("#source-query");
  const count = document.querySelector("[data-source-count]");
  const empty = document.querySelector("[data-source-empty]");
  const buttons = [...document.querySelectorAll("[data-filter]")];
  const groups = [...document.querySelectorAll("[data-group]")];
  const items = [...document.querySelectorAll(".source")];
  if (!input || !items.length) return;

  let kind = "all";
  const normalize = (s) => s.toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  const apply = () => {
    const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean);
    let shown = 0;
    items.forEach((item) => {
      const text = normalize(item.textContent);
      const ok = (kind === "all" || item.dataset.kind === kind) && terms.every((t) => text.includes(t));
      item.hidden = !ok;
      if (ok) shown += 1;
    });
    groups.forEach((g) => { g.hidden = !g.querySelector(".source:not([hidden])"); });
    count.textContent = `${shown} of ${items.length} sources`;
    empty.hidden = shown > 0;
  };

  input.addEventListener("input", apply);
  buttons.forEach((b) => b.addEventListener("click", () => {
    kind = b.dataset.filter;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    apply();
  }));
  apply();
})();
