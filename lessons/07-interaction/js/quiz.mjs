export const QUIZ = [
  { q: { zh: "1. M1 的 A 与 M2 的 C 在 x=6 擦边相切，是否算严格跨层交互对？", en: "1. M1 block A and M2 block C touch flush at x=6. Valid strict interaction pair?" }, opts: [{ zh: "否（ox = 0，非内点重叠）", en: "No (ox = 0, not interior)" }, { zh: "是（异层即算）", en: "Yes (different layers)" }], ans: 0, why: { zh: "严格内点重叠要求 ox > 0 且 oy > 0。", en: "Strict interior overlap demands both ox > 0 and oy > 0." }, reviewScene: "touch" },
  { q: { zh: "2. 同样在 M1 上的 A 与 B 重叠了一大块，为什么被跨层交互过滤排除？", en: "2. Why are overlapping M1 shapes A and B excluded from cross-layer pairs?" }, opts: [{ zh: "因为面积太小", en: "Area too small" }, { zh: "因为 layer_a == layer_b（同层规则负责）", en: "Because layer_a == layer_b" }], ans: 1, why: { zh: "跨层交互仅筛选异层候选对。", en: "Cross-layer filtering explicitly requires layer_a != layer_b." }, reviewScene: "same" }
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
