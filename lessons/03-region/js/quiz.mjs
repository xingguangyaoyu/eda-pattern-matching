export const QUIZ = [
  { q: { zh: "1. 在 M1 最小宽度要求为 2 时，R1(8×1, 面积 8) 的结果是？", en: "1. Under M1 min_width = 2, R1 (8×1, area 8) is:" }, opts: [{ zh: "违规（min=1 < 2）", en: "FAIL (min=1 < 2)" }, { zh: "通过（面积 8 ≥ 4）", en: "PASS (area 8 ≥ 4)" }], ans: 0, why: { zh: "细长线受最短边控制，必须判断 min(w, h) ≥ limit。", en: "Thin wires fail etching; always check min(w, h) ≥ limit." }, reviewScene: "formula" },
  { q: { zh: "2. 若规则表设为 M1=2、M2=1，则 M2 上的 3×1 图形 R3 会怎样？", en: "2. With M1=2 and M2=1, a 3×1 shape R3 on M2:" }, opts: [{ zh: "违规（借用 M1 规则）", en: "FAIL (uses M1 rule)" }, { zh: "通过（按自身层查表）", en: "PASS (uses M2 rule)" }], ans: 1, why: { zh: "每一层独立查自己的设计规则表。", en: "Each layer validates against its own rule threshold." }, reviewScene: "layer" }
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
