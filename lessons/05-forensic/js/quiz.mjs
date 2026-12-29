export const QUIZ = [
  { q: { zh: "1. 报告中第 3 条声称 B–C 违规，但实测间距为 3（阈值 2），它属于？", en: "1. Entry #3 claims B–C fails with gap=3 and limit=2. That is a:" }, opts: [{ zh: "误报（False Positive）", en: "False Positive" }, { zh: "漏报（False Negative）", en: "False Negative" }], ans: 0, why: { zh: "把合法图形误判为违规属于误报（FP）。", en: "Flagging a legal region as violating is a false positive." }, reviewScene: "dup_fp" },
  { q: { zh: "2. 哪类报告错误最容易直接导致流片短路？", en: "2. Which report defect most directly risks shipping real silicon shorts?" }, opts: [{ zh: "重复 Marker", en: "Duplicate marker" }, { zh: "漏报（真实缺陷未写入报告）", en: "Missed defect (False Negative)" }], ans: 1, why: { zh: "重复只会浪费人工核查时间，而漏报会让真违规直接流片！", en: "Duplicates waste triage time, while false negatives slip directly into tapeout!" }, reviewScene: "missed" }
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
