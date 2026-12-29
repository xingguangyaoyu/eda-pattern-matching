export const QUIZ = [
  { q: { zh: "1. 扫描线检查间距时，图形退场（CLOSE）事件应设在？", en: "1. During sweep-line spacing checks, a shape closes at:" }, opts: [{ zh: "x1（图形自身右边界）", en: "x1 (right edge)" }, { zh: "x1 + min_space（保留影响窗口）", en: "x1 + min_space (halo window)" }], ans: 1, why: { zh: "留出 min_space 才能确保所有距离小于阈值的后续邻居都能在活跃集合中遇到它。", en: "Extending by min_space keeps every potential violator inside the active set." }, reviewScene: "sweep" },
  { q: { zh: "2. 一条规范的 DRC Marker 至少应包含哪些字段？", en: "2. What fields belong in a canonical DRC Marker?" }, opts: [{ zh: "规则、层名、违规框、实测值与阈值", en: "Rule, layer, box, measured, and limit" }, { zh: "仅一个“ERROR”字符串", en: "Just an 'ERROR' string" }], ans: 0, why: { zh: "可审计的元组才能支撑后续报告复核、去重和自动修复。", en: "Structured tuples enable downstream forensic auditing and autofix." }, reviewScene: "marker" }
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
