/* Модель эффекта на 1000 комнат: ползунки меняют допущения, цифры пересчитываются */
(() => {
  const box = document.getElementById("model");
  if (!box) return;
  const ROOMS = 1000, PAX = 4;
  const fmt = (n) => Math.round(n).toLocaleString("ru-RU");
  const k = {};
  const inputs = box.querySelectorAll("[data-k]");
  const defaults = {}; inputs.forEach((i) => (defaults[i.dataset.k] = i.value));
  const set = (sel, v) => box.querySelectorAll(sel).forEach((el) => (el.textContent = v));
  function calc() {
    inputs.forEach((i) => (k[i.dataset.k] = +i.value));
    const inv = ROOMS * k.inv, open = inv * k.open / 100, vote = open * k.vote / 100, fresh = vote * k.fresh / 100;
    const groups = ROOMS * k.done / 100 * k.go / 100, k2 = vote * k.own / 100, kf = k.inv * k.open / 100 * k.vote / 100 * k.own / 100;
    set('[data-o="inv"]', k.inv); ["open", "vote", "fresh", "done", "go", "own"].forEach((x) => set(`[data-o="${x}"]`, k[x] + "%"));
    const max = ROOMS * 6;
    [["inv", inv], ["open", open], ["vote", vote], ["fresh", fresh]].forEach(([x, v]) => {
      set(`[data-v="${x}"]`, fmt(v));
      const bar = box.querySelector(`[data-bar="${x}"]`); if (bar) bar.style.setProperty("--w", (v / max * 100).toFixed(1) + "%");
    });
    set('[data-v="fresh2"]', "≈" + fmt(fresh));
    set('[data-v="groups"]', fmt(groups));
    set('[data-v="pax"]', `≈${fmt(groups * PAX)} билетов и жильё на всех`);
    set('[data-v="k2"]', "+" + fmt(k2));
    set('[data-v="kf"]', kf >= 1 ? `коэффициент ${kf.toFixed(2).replace(".", ",")}: петля растёт сама` : `коэффициент ${kf.toFixed(2).replace(".", ",")}: сама не растёт, но приводит людей`);
  }
  box.addEventListener("input", calc);
  box.querySelector("[data-k-reset]").addEventListener("click", () => { inputs.forEach((i) => (i.value = defaults[i.dataset.k])); calc(); });
  calc();
})();
