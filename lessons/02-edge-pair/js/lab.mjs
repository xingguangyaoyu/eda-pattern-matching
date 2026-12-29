import { facingPairs } from "./model.mjs";
const REF_PY = `def facing_pairs(shapes, min_space=2, require_overlap=True):
    out = []
    for i, a in enumerate(shapes):
        for b in shapes[i+1:]:
            if a["layer"] != b["layer"]: continue
            ov_y = min(a["y1"], b["y1"]) - max(a["y0"], b["y0"])
            if require_overlap and ov_y <= 0: continue
            gap = b["x0"] - a["x1"] if b["x0"] >= a["x1"] else a["x0"] - b["x1"]
            if gap < min_space: out.append((a["id"], b["id"], gap, ov_y))
    return out`;

export function mountLab(root, getLang) {
  let state = { minSpace: 2, dx: 0, reqOv: true };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en";
    const shapes = [
      { id: "A", layer: "M1", x0: 2, y0: 2, x1: 6, y1: 6 },
      { id: "B", layer: "M1", x0: 7 + state.dx, y0: 3, x1: 11 + state.dx, y1: 7 },
      { id: "C", layer: "M1", x0: 7, y0: 7, x1: 11, y1: 10 },
    ];
    const pairs = facingPairs(shapes, state.minSpace, state.reqOv);
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 56 + (x / 16) * 572, sy = (y) => 278 - (y / 11) * 244;
      let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
      for (let x = 0; x <= 16; x += 2) g += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(11)}" stroke="#e6ebe3"/><text x="${sx(x)}" y="295" text-anchor="middle" font-size="10" fill="#5c706a">${x}</text>`;
      for (const p of pairs) {
        if (p.ovY > 0) g += `<rect x="${sx(p.gx0)}" y="${sy(p.hiY)}" width="${Math.max(4, sx(p.gx1)-sx(p.gx0))}" height="${sy(p.loY)-sy(p.hiY)}" fill="rgba(180,35,24,0.22)" stroke="#b42318" stroke-width="2" stroke-dasharray="4 3"/>`;
        else g += `<line x1="${sx(6)}" y1="${sy(6)}" x2="${sx(7)}" y2="${sy(7)}" stroke="#b42318" stroke-width="3" stroke-dasharray="5 3"/>`;
      }
      for (const s of shapes) {
        const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
        const bad = pairs.some((p) => p.a === s.id || p.b === s.id);
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${bad ? "rgba(180,35,24,0.10)" : "#e6efe7"}" stroke="${bad ? "#b42318" : "#2d685f"}" stroke-width="2.3"/>`;
        g += `<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="12" font-weight="750" fill="${bad ? "#b42318" : "#2d685f"}">${s.id}·M1</text>`;
      }
      svg.innerHTML = g;
    }
    const fp = pairs.filter((p) => p.ovY <= 0).length;
    const m = el("lab-metrics");
    if (m) m.innerHTML = `<div class="kpi ${pairs.length ? "bad" : "ok"}"><b>${pairs.length}</b><span>${en ? "flagged pairs" : "报告违规对"}</span></div><div class="kpi"><b>${1 + state.dx}</b><span>gap(A,B)</span></div><div class="kpi"><b>${state.minSpace}</b><span>min_space</span></div><div class="kpi ${fp ? "bad" : "ok"}"><b>${fp}</b><span>${en ? "false pos" : "误报数"}</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (fp ? "bad" : (pairs.length ? "bad" : "ok"));
      fb.textContent = fp
        ? (en ? "Bug active: Y-overlap disabled! Diagonal A–C (ov_y=-1) triggered a FALSE spacing violation." : "故障模式：已关闭 Y 投影重叠检查！斜向 A–C（ov_y=-1）产生了误报。")
        : (pairs.length ? (en ? `True violation: A–B gap=${1+state.dx} < min_space=${state.minSpace} (ov_y=3 > 0).` : `真实违规：A–B 间距 ${1+state.dx} < 阈值 ${state.minSpace}（Y 重叠=3）。`)
        : (en ? `Clean! All facing pairs satisfy gap ≥ ${state.minSpace}.` : `合法通过！所有相对边对均满足间距 ≥ ${state.minSpace}。`));
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ minSpace: state.minSpace, dx: state.dx, requireOverlap: state.reqOv, pairs }, null, 2));
    if (el("lab-lim-val")) el("lab-lim-val").textContent = String(state.minSpace);
    if (el("lab-dx-val")) el("lab-dx-val").textContent = `+${state.dx}`;
    root?.querySelectorAll("[data-ov]").forEach((b) => b.classList.toggle("btn-primary", (b.dataset.ov === "on") === state.reqOv));
  }
  el("lab-lim")?.addEventListener("input", (e) => { state.minSpace = Number(e.target.value); render(); });
  el("lab-dx")?.addEventListener("input", (e) => { state.dx = Number(e.target.value); render(); });
  root?.querySelectorAll("[data-ov]").forEach((b) => b.addEventListener("click", () => { state.reqOv = b.dataset.ov === "on"; render(); }));
  el("lab-reset")?.addEventListener("click", () => { state = { minSpace: 2, dx: 0, reqOv: true }; if (el("lab-lim")) el("lab-lim").value="2"; if (el("lab-dx")) el("lab-dx").value="0"; render(); });
  render(); return { refresh: render };
}
