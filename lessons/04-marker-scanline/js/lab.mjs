import { SWEEP_SHAPES, runSweep } from "./model.mjs";
const REF_PY = `for x, kind, s in sorted_events:  # close at x1 + min_space
    if kind == "CLOSE": active.remove(s)
    else:
        for p in active:
            if ov_y(p, s) > 0 and 0 <= s.x0 - p.x1 < min_space:
                emit_marker("MIN_SPACE", p, s)
        active.append(s)`;
export function mountLab(root, getLang) {
  let state = { x: 10, lim: 2 };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en";
    const res = runSweep(SWEEP_SHAPES, state.lim, state.x);
    const actIds = new Set(res.active.map((a) => a.id));
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 44 + (x / 17) * 594, sy = (y) => 274 - (y / 7.5) * 224;
      let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
      for (let x = 0; x <= 16; x += 2) g += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(7)}" stroke="#e6ebe3"/><text x="${sx(x)}" y="294" text-anchor="middle" font-size="10" fill="#5c706a">${x}</text>`;
      for (const s of SWEEP_SHAPES) {
        const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
        const a = actIds.has(s.id);
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${a ? "rgba(217,119,6,0.18)" : "#e6efe7"}" stroke="${a ? "#b45309" : "#2d685f"}" stroke-width="${a ? "2.8" : "2"}"/>`;
        g += `<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="11.5" font-weight="750" fill="${a ? "#b45309" : "#2d685f"}">${s.id}</text>`;
      }
      for (const mk of res.markers) {
        const [x0,y0,x1,y1] = mk.box;
        g += `<rect x="${sx(x0)}" y="${sy(y1)}" width="${sx(x1)-sx(x0)}" height="${sy(y0)-sy(y1)}" fill="rgba(180,35,24,0.28)" stroke="#b42318" stroke-width="2" stroke-dasharray="4 2"/>`;
      }
      g += `<line x1="${sx(state.x)}" y1="26" x2="${sx(state.x)}" y2="276" stroke="#d97706" stroke-width="3" stroke-dasharray="7 4"/>` +
        `<rect x="${sx(state.x)-24}" y="12" width="48" height="18" rx="4" fill="#d97706"/><text x="${sx(state.x)}" y="25" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">x=${state.x}</text>`;
      svg.innerHTML = g;
    }
    const m = el("lab-metrics");
    if (m) m.innerHTML = `<div class="kpi"><b>${res.active.length}</b><span>${en ? "active" : "活跃图形"}</span></div><div class="kpi ok"><b>${res.checks}/${res.naive}</b><span>${en ? "checks" : "比较次数"}</span></div><div class="kpi ${res.markers.length ? "bad" : "ok"}"><b>${res.markers.length}</b><span>${en ? "markers" : "违规标记"}</span></div><div class="kpi"><b>${state.lim}</b><span>min_space</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (res.markers.length ? "bad" : "ok");
      fb.textContent = en
        ? `At x=${state.x}: active=[${res.active.map((a)=>a.id).join(",") || "none"}], emitted ${res.markers.length} canonical marker(s) in ${res.checks} checks (vs ${res.naive} naive).`
        : `扫描线位于 x=${state.x}：活跃集合=[${res.active.map((a)=>a.id).join(",") || "空"}]，已发出 ${res.markers.length} 条规范 Marker，仅比较 ${res.checks} 次（两两比较需 ${res.naive} 次）。`;
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ sweepX: state.x, minSpace: state.lim, active: res.active.map((a)=>a.id), markers: res.markers }, null, 2));
    if (el("lab-x-val")) el("lab-x-val").textContent = String(state.x);
    if (el("lab-lim-val")) el("lab-lim-val").textContent = String(state.lim);
  }
  el("lab-x")?.addEventListener("input", (e) => { state.x = Number(e.target.value); render(); });
  el("lab-lim")?.addEventListener("input", (e) => { state.lim = Number(e.target.value); render(); });
  el("lab-reset")?.addEventListener("click", () => { state = { x: 10, lim: 2 }; if (el("lab-x")) el("lab-x").value="10"; if (el("lab-lim")) el("lab-lim").value="2"; render(); });
  render(); return { refresh: render };
}
