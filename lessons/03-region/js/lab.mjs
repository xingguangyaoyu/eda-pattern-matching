import { REGION_SHAPES, checkWidth } from "./model.mjs";
const REF_PY = `def check_width(shapes, rules, area_bug=False):
    out = []
    for s in shapes:
        w, h = s["x1"]-s["x0"], s["y1"]-s["y0"]
        lim = rules[s["layer"]]
        ok = (w*h >= lim*lim) if area_bug else (min(w, h) >= lim)
        out.append((s["id"], ok))
    return out`;
export function mountLab(root, getLang) {
  let state = { m1: 2, m2: 2, areaBug: false };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en";
    const items = checkWidth(REGION_SHAPES, { M1: state.m1, M2: state.m2 }, state.areaBug);
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 56 + (x / 10) * 572, sy = (y) => 278 - (y / 8.5) * 238;
      let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
      for (const r of items) {
        const x = sx(r.x0), y = sy(r.y1), w = sx(r.x1)-x, h = sy(r.y0)-y;
        const sc = r.pass ? (r.layer === "M2" ? "#3b6fa0" : "#2d685f") : "#b42318";
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${r.pass ? (r.layer==="M2"?"#e7eff8":"#e6efe7") : "rgba(180,35,24,0.14)"}" stroke="${sc}" stroke-width="2.4" ${r.pass ? "" : 'stroke-dasharray="6 3"'}/>`;
        g += `<text x="${x+w/2}" y="${y-8}" text-anchor="middle" font-size="11.5" font-weight="750" fill="${sc}">${r.id}·${r.layer} (${r.w}×${r.h}) ${r.pass?"PASS":"FAIL"}</text>`;
      }
      svg.innerHTML = g;
    }
    const fails = items.filter((x) => !x.pass).length;
    const m = el("lab-metrics");
    if (m) m.innerHTML = `<div class="kpi ${fails ? "bad" : "ok"}"><b>${fails}</b><span>${en ? "violations" : "违规图形"}</span></div><div class="kpi"><b>${state.m1}</b><span>M1 min_w</span></div><div class="kpi"><b>${state.m2}</b><span>M2 min_w</span></div><div class="kpi ${state.areaBug ? "bad" : "ok"}"><b>${state.areaBug ? "AREA" : "min(w,h)"}</b><span>${en ? "mode" : "检查方式"}</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (state.areaBug ? "bad" : (fails ? "bad" : "ok"));
      fb.textContent = state.areaBug
        ? (en ? "Bug active! Area check falsely PASSES skinny R1 (8×1, area=8 ≥ 4)!" : "故障模式：面积法错误放行了细长线 R1（8×1，面积 8 ≥ 4）！")
        : (en ? `Real min(w,h) check: ${fails} violation(s) under M1=${state.m1}, M2=${state.m2}.` : `真实最短边判定：当前 M1=${state.m1}、M2=${state.m2} 下共 ${fails} 处违规。`);
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ rules: { M1: state.m1, M2: state.m2 }, areaBug: state.areaBug, items }, null, 2));
    if (el("lab-m1-val")) el("lab-m1-val").textContent = String(state.m1);
    if (el("lab-m2-val")) el("lab-m2-val").textContent = String(state.m2);
    root?.querySelectorAll("[data-bug]").forEach((b) => b.classList.toggle("btn-primary", (b.dataset.bug === "area") === state.areaBug));
  }
  el("lab-m1")?.addEventListener("input", (e) => { state.m1 = Number(e.target.value); render(); });
  el("lab-m2")?.addEventListener("input", (e) => { state.m2 = Number(e.target.value); render(); });
  root?.querySelectorAll("[data-bug]").forEach((b) => b.addEventListener("click", () => { state.areaBug = b.dataset.bug === "area"; render(); }));
  el("lab-reset")?.addEventListener("click", () => { state = { m1: 2, m2: 2, areaBug: false }; if (el("lab-m1")) el("lab-m1").value="2"; if (el("lab-m2")) el("lab-m2").value="2"; render(); });
  render(); return { refresh: render };
}
