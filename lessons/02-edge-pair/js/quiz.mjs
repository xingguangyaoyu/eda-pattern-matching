export const QUIZ = [
  { q: { zh: "1. 在 min_space = 2 时，A(x1=6, y=[2,6]) 与斜上方 C(x0=7, y=[7,10]) 是否构成间距违规？", en: "1. With min_space = 2, do A(x1=6, y=[2,6]) and C(x0=7, y=[7,10]) violate facing spacing?" }, opts: [{ zh: "是（7−6 = 1 < 2）", en: "Yes (7−6 = 1 < 2)" }, { zh: "否（Y 投影不重叠）", en: "No (Y projection overlap ≤ 0)" }], ans: 1, why: { zh: "两块在纵轴上错开，ov_y = -1，不构成相对边对。", en: "Their Y ranges are disjoint (ov_y = -1), so they never face." }, reviewScene: "corner" },
  { q: { zh: "2. 若 gap == min_space（例如 1 == 1），检查判定结果为？", en: "2. When gap == min_space (e.g. 1 == 1), the verdict is:" }, opts: [{ zh: "合法通过（严格 < 才违规）", en: "PASS (strict < triggers DRC)" }, { zh: "违规", en: "FAIL" }], ans: 0, why: { zh: "最小间距规则满足 gap ≥ min_space 即合法，只有严格小于才报违规。", en: "Spacing passes whenever gap ≥ min_space; only strict < fails." }, reviewScene: "overlap" }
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
