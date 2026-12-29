export const QUIZ = [
  {
    q: { zh: "1. 当最小包围要求为 1 时，M2 裕量 (1, 7, 0, 2) 是否通过检查？", en: "1. With min enclosure = 1, does M2 margin (1, 7, 0, 2) pass?" },
    opts: [{ zh: "通过（均非负）", en: "PASS (none negative)" }, { zh: "违规（B = 0 < 1）", en: "FAIL (B = 0 < 1)" }],
    ans: 1,
    why: { zh: "边沿相切裕量为 0，仍严格小于要求 1，存在套刻断路风险。", en: "Flush edge gives margin 0, still strictly less than 1." },
    reviewScene: "flush",
  },
  {
    q: { zh: "2. 为什么过孔 V 的包围检查必须同时检查 M1 与 M2 两层？", en: "2. Why must via enclosure check both M1 and M2 independently?" },
    opts: [{ zh: "任一层移偏都会导致垂直互联失效", en: "Misalignment on either layer breaks vertical contact" }, { zh: "因为 M2 永远比 M1 小", en: "Because M2 is always smaller than M1" }],
    ans: 0,
    why: { zh: "如本课反例，M1 (3,3,1,1) 通过时，移偏的 M2 B=-5 依然会造成断路。", en: "As shown, M1 passes with (3,3,1,1) while shifted M2 fails at B=-5." },
    reviewScene: "stack",
  },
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
  render();
  return { refresh: render };
}
