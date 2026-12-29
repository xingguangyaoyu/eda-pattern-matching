import { FORENSIC_SHAPES, REPORT_ROWS } from "./model.mjs";
const REF_PY = `assert len(dups) == 1        # #2 duplicates #1
assert len(false_pos) == 1   # #3 claims B-C gap=3 < 2
assert len(missed) == 1      # A-B gap=1 < 2 omitted!`;
export function mountLab(root, getLang) {
  let state = { picks: { "#1": "", "#2": "", "#3": "" }, flagAB: false };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en";
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 56 + (x / 11) * 568, sy = (y) => 270 - (y / 5.5) * 214;
      let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
      for (const s of FORENSIC_SHAPES) {
        const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${s.id==="A" ? "rgba(180,35,24,0.12)" : "#e6efe7"}" stroke="${s.id==="A" ? "#b42318" : "#2d685f"}" stroke-width="2.4"/>`;
        g += `<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="12.5" font-weight="750" fill="${s.id==="A" ? "#b42318" : "#2d685f"}">${s.id}</text>`;
      }
      if (state.flagAB) g += `<rect x="${sx(1)}" y="${sy(4)}" width="${sx(2)-sx(1)}" height="${sy(0)-sy(4)}" fill="rgba(180,35,24,0.28)" stroke="#b42318" stroke-width="2" stroke-dasharray="4 2"/>`;
      g += `<text x="${sx(1.5)}" y="294" text-anchor="middle" font-size="10.5" fill="#b42318">gap(A,B)=1</text><text x="${sx(6.5)}" y="294" text-anchor="middle" font-size="10.5" fill="#1e6b4a">gap(B,C)=3</text>`;
      svg.innerHTML = g;
    }
    const rightRows = REPORT_ROWS.filter((r) => state.picks[r.id] === r.truth).length;
    const score = rightRows + (state.flagAB ? 1 : 0);
    const m = el("lab-metrics");
    if (m) m.innerHTML = `<div class="kpi ${score===4?"ok":"bad"}"><b>${score}/4</b><span>${en ? "audit score" : "审计得分"}</span></div><div class="kpi"><b>${rightRows}/3</b><span>${en ? "rows judged" : "已判对条目"}</span></div><div class="kpi ${state.flagAB?"ok":"bad"}"><b>${state.flagAB?"YES":"NO"}</b><span>${en ? "A-B flagged" : "补报 A-B"}</span></div><div class="kpi"><b>2</b><span>${en ? "true defects" : "真实缺陷数"}</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (score === 4 ? "ok" : "bad");
      fb.textContent = score === 4
        ? (en ? "Signoff audit PASSED! #1 VALID, #2 DUPLICATE, #3 FALSE_POS, and missed A–B restored." : "签核复核通过！#1 有效、#2 重复、#3 误报，并成功补齐漏报的 A–B。")
        : (en ? "Classify #1/#2/#3 as VALID / DUPLICATE / FALSE_POS, and toggle Flag missed A–B." : "请将 #1/#2/#3 标为 VALID / DUPLICATE / FALSE_POS，并勾选补报漏报项 A–B。");
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ picks: state.picks, flagAB: state.flagAB, score }, null, 2));
    root?.querySelectorAll("[data-row]").forEach((b) => b.classList.toggle("btn-primary", state.picks[b.dataset.row] === b.dataset.val));
    el("lab-miss")?.classList.toggle("btn-primary", state.flagAB);
  }
  root?.querySelectorAll("[data-row]").forEach((b) => b.addEventListener("click", () => { state.picks[b.dataset.row] = b.dataset.val; render(); }));
  el("lab-miss")?.addEventListener("click", () => { state.flagAB = !state.flagAB; render(); });
  el("lab-reset")?.addEventListener("click", () => { state = { picks: { "#1": "", "#2": "", "#3": "" }, flagAB: false }; render(); });
  render(); return { refresh: render };
}
