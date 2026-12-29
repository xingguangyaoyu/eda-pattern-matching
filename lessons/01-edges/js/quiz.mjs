export const QUIZ = [
  { q: { zh: "1. 两个紧贴的矩形共享一条竖线时，共输出多少条边记录？", en: "1. Two touching rectangles sharing an edge emit:" }, opts: [{ zh: "7 条", en: "7" }, { zh: "8 条（不合并共享边）", en: "8 (never merged)" }], ans: 1, why: { zh: "每块矩形各自保留 4 条边与 owner 字段，避免归属丢失。", en: "Each shape keeps its own 4 records with owner intact." }, reviewScene: "shared" },
  { q: { zh: "2. 4 个轴对齐矩形共产生多少条水平边 H 和垂直边 V？", en: "2. Four rectangles produce how many H and V edge records?" }, opts: [{ zh: "8 H + 8 V = 16 条", en: "8 H + 8 V = 16" }, { zh: "4 H + 4 V = 8 条", en: "4 H + 4 V = 8" }], ans: 0, why: { zh: "每个矩形有底/顶 2 条 H 与左/右 2 条 V。", en: "Each rectangle emits 2 H + 2 V = 4 records." }, reviewScene: "fields" }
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
