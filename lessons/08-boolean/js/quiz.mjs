export const QUIZ = [
  { q: { zh: "1. 金属 M 完全覆盖过孔 V 时，哪个布尔差集面积必等于 0？", en: "1. When metal M covers via V completely, which area equals 0?" }, opts: [{ zh: "area(V AND-NOT M)", en: "area(V AND-NOT M)" }, { zh: "area(V AND M)", en: "area(V AND M)" }], ans: 0, why: { zh: "没有露出的过孔残差即 V \\ M 为空集，面积 = 0。", en: "No uncovered sliver means empty set V \\ M with area 0." }, reviewScene: "residual" },
  { q: { zh: "2. 过孔面积 16、交集面积 12 时，未覆盖残差 V \\ M 的面积是？", en: "2. If area(V) = 16 and area(V AND M) = 12, area(V \\ M) is:" }, opts: [{ zh: "28", en: "28" }, { zh: "4", en: "4" }], ans: 1, why: { zh: "差集面积 = area(V) - area(V ∩ M) = 16 - 12 = 4。", en: "Residual deficit = 16 - 12 = 4." }, reviewScene: "fix" }
];
export function mountQuiz(root, getLang, onReview) {
  function render() {
    const lang = getLang(), en = lang === "en";
    root.innerHTML = QUIZ.map((item, idx) => `<article class="quiz-item" data-i="${idx}"><p class="quiz-q">${item.q[lang]}</p><div class="quiz-opts">${item.opts.map((o, j) => `<button type="button" data-j="${j}">${o[lang]}</button>`).join("")}</div><p class="quiz-fb" hidden></p></article>`).join("");
    root.querySelectorAll(".quiz-item").forEach((art) => {
      const item = QUIZ[Number(art.dataset.i)], fb = art.querySelector(".quiz-fb");
      art.querySelectorAll("button").forEach((btn) => btn.addEventListener("click", () => {
        const j = Number(btn.dataset.j), ok = j === item.ans;
        art.querySelectorAll("button").forEach((b, k) => b.className = k === item.ans ? "is-ok" : (k === j ? "is-bad" : ""));
        fb.hidden = false; fb.className = "quiz-fb " + (ok ? "ok" : "bad");
        fb.innerHTML = `${ok ? "✓ " : "✗ "}${item.why[lang]} <a href="#watch" class="quiz-rev">${en ? "Review ↗" : "回看讲解 ↗"}</a>`;
        fb.querySelector(".quiz-rev")?.addEventListener("click", (e) => { e.preventDefault(); onReview?.(item.reviewScene); });
      }));
    });
  }
  render(); return { refresh: render };
}
