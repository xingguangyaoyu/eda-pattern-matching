import { VIA, boolMetrics } from "./model.mjs";
const REF_PY = `a_and = max(0, min(v.x1,m.x1)-max(v.x0,m.x0)) * max(0, min(v.y1,m.y1)-max(v.y0,m.y0))
deficit = area(v) - a_and   # VIA AND-NOT M
assert (deficit == 0) == legal_coverage`;
export function mountLab(root, getLang) {
  let state = { op: "AND_NOT", mx1: 7 };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en";
    const m = { x0: 2, y0: 2, x1: state.mx1, y1: 8 };
    const bm = boolMetrics(VIA, m);
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 56 + (x / 11) * 568, sy = (y) => 274 - (y / 9) * 234;
      let g = `<defs><pattern id="labHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#b42318" stroke-width="2.6"/></pattern></defs><rect width="680" height="320" fill="#fcfcf8"/>`;
      g += `<rect x="${sx(m.x0)}" y="${sy(m.y1)}" width="${sx(m.x1)-sx(m.x0)}" height="${sy(m.y0)-sy(m.y1)}" fill="${state.op==="OR"||state.op==="XOR"?"rgba(45,104,95,0.34)":"rgba(45,104,95,0.14)"}" stroke="#2d685f" stroke-width="2.2"/>`;
      g += `<rect x="${sx(VIA.x0)}" y="${sy(VIA.y1)}" width="${sx(VIA.x1)-sx(VIA.x0)}" height="${sy(VIA.y0)-sy(VIA.y1)}" fill="${state.op==="OR"?"rgba(180,83,9,0.32)":"rgba(180,83,9,0.16)"}" stroke="#b45309" stroke-width="2.2"/>`;
      if (state.op === "AND" && bm.AND > 0) g += `<rect x="${sx(bm.ix0)}" y="${sy(bm.iy1)}" width="${sx(bm.ix1)-sx(bm.ix0)}" height="${sy(bm.iy0)-sy(bm.iy1)}" fill="rgba(30,107,74,0.45)" stroke="#1e6b4a" stroke-width="2.4"/>`;
      if (state.op === "XOR" && bm.AND > 0) g += `<rect x="${sx(bm.ix0)}" y="${sy(bm.iy1)}" width="${sx(bm.ix1)-sx(bm.ix0)}" height="${sy(bm.iy0)-sy(bm.iy1)}" fill="#fcfcf8" stroke="#3b6fa0" stroke-width="1.8" stroke-dasharray="4 3"/>`;
      if ((state.op === "AND_NOT" || state.op === "XOR") && bm.AND_NOT > 0) g += `<rect x="${sx(state.mx1)}" y="${sy(VIA.y1)}" width="${sx(VIA.x1)-sx(state.mx1)}" height="${sy(VIA.y0)-sy(VIA.y1)}" fill="url(#labHatch)" stroke="#b42318" stroke-width="2.4"/>`;
      g += `<text x="56" y="24" font-size="11" font-family="ui-monospace,monospace" font-weight="700" fill="#5c706a">OP=${state.op} · M.x1=${state.mx1} · area(V\\M)=${bm.AND_NOT}</text>`;
      svg.innerHTML = g;
    }
    const met = el("lab-metrics");
    if (met) met.innerHTML = `<div class="kpi ${bm.legal?"ok":"bad"}"><b>${bm.AND_NOT}</b><span>V \\ M</span></div><div class="kpi ok"><b>${bm.AND}</b><span>AND</span></div><div class="kpi"><b>${bm.OR}</b><span>OR</span></div><div class="kpi"><b>${bm.XOR}</b><span>XOR</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (bm.legal ? "ok" : "bad");
      fb.textContent = bm.legal
        ? (en ? `Legal coverage proved! area(VIA AND-NOT M) == 0 (AND=${bm.AND}).` : `覆盖证明通过！残差面积 area(VIA AND-NOT M) == 0（交集=${bm.AND}）。`)
        : (en ? `Uncovered deficit = ${bm.AND_NOT} (hatched crimson). Slide M.x1 right to 8 to close it.` : `仍存在面积 ${bm.AND_NOT} 的未覆盖红斜线残差！将 M.x1 右拖到 8 归零。`);
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ op: state.op, mx1: state.mx1, ...bm }, null, 2));
    if (el("lab-mx-val")) el("lab-mx-val").textContent = String(state.mx1);
    root?.querySelectorAll("[data-op]").forEach((b) => b.classList.toggle("btn-primary", b.dataset.op === state.op));
  }
  root?.querySelectorAll("[data-op]").forEach((b) => b.addEventListener("click", () => { state.op = b.dataset.op; render(); }));
  el("lab-mx")?.addEventListener("input", (e) => { state.mx1 = Number(e.target.value); render(); });
  el("lab-reset")?.addEventListener("click", () => { state = { op: "AND_NOT", mx1: 7 }; if (el("lab-mx")) el("lab-mx").value="7"; render(); });
  render(); return { refresh: render };
}
