import { BASE_SHAPES, ABUT_SHAPES, stats } from "./model.mjs";
const REF_PYTHON = `def extract_edges(shapes):
    out = []
    for s in shapes:
        for d, pos, lo, hi, o in [("bottom",s["y0"],s["x0"],s["x1"],"H"),("top",s["y1"],s["x0"],s["x1"],"H"),("left",s["x0"],s["y0"],s["y1"],"V"),("right",s["x1"],s["y0"],s["y1"],"V")]:
            out.append({"owner":s["id"],"layer":s["layer"],"dir":d,"pos":pos,"lo":lo,"hi":hi})
    return out  # never merged!`;
export function mountLab(root, getLang) {
  let state = { mode: "base", layer: "ALL" };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en", raw = state.mode === "abut" ? ABUT_SHAPES : BASE_SHAPES;
    const shapes = state.layer === "ALL" ? raw : raw.filter((s) => s.layer === state.layer);
    const st = stats(shapes), maxX = state.mode === "abut" ? 10 : 18, maxY = state.mode === "abut" ? 5 : 14;
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 48 + (x / maxX) * 584, sy = (y) => 262 - (y / maxY) * 224;
      const LCOL = { M1: "#2d685f", M2: "#3b6fa0", VIA: "#b45309" }, LFILL = { M1: "#e6efe7", M2: "#e7eff8", VIA: "#fff4e5" };
      let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
      for (const s of shapes) {
        const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1) - x, h = sy(s.y0) - y;
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${LFILL[s.layer]}" stroke="${LCOL[s.layer]}" stroke-width="2.2"/>`;
        const lx = s.id === "A" ? x + 10 : x + w / 2, ly = s.id === "A" ? y + h - 9 : y + h / 2 + 5;
        g += `<text x="${lx}" y="${ly}" text-anchor="${s.id === "A" ? "start" : "middle"}" font-size="12.5" font-weight="750" fill="${LCOL[s.layer]}">${s.id}·${s.layer}</text>`;
      }
      if (state.mode === "abut") g += `<line x1="${sx(4) - 2}" y1="${sy(3.3)}" x2="${sx(4) - 2}" y2="${sy(-0.2)}" stroke="#2d685f" stroke-width="3"/><line x1="${sx(4) + 2}" y1="${sy(3.3)}" x2="${sx(4) + 2}" y2="${sy(-0.2)}" stroke="#b42318" stroke-width="3"/>`;
      g += `<text x="48" y="302" font-size="11" font-family="ui-monospace,monospace" fill="#364d47">${en ? "Sample:" : "样本:"} ${st.edges.slice(0, 2).map((e) => `${e.owner}:${e.dir}(${e.orient}@${e.pos})`).join("  ·  ")} ...</text>`;
      svg.innerHTML = g;
    }
    const m = el("lab-metrics");
    if (m) m.innerHTML = `<div class="kpi ok"><b>${st.edgeCount}</b><span>${en ? "edge records" : "边记录总数"}</span></div><div class="kpi"><b>${shapes.length}</b><span>${en ? "shapes" : "图形数"}</span></div><div class="kpi"><b>${st.hCount}/${st.vCount}</b><span>H / V</span></div><div class="kpi"><b>${st.totalLen}</b><span>${en ? "total len" : "总边长"}</span></div>`;
    el("lab-py") && (el("lab-py").textContent = REF_PYTHON);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ mode: state.mode, layer: state.layer, edgeCount: st.edgeCount, sample: st.edges.slice(0, 8) }, null, 2));
    const fb = el("lab-feedback"); if (fb) { fb.className = "lab-feedback ok"; fb.textContent = state.mode === "abut" ? (en ? `Two touching rectangles emit ${st.edgeCount} separate edge records (A:right and B:left are NEVER merged).` : `两个紧贴矩形共输出 ${st.edgeCount} 条独立边记录（A:right 与 B:left 绝不合并）。`) : (en ? `Extracted ${st.edgeCount} edge records across ${shapes.length} shapes (filter=${state.layer}).` : `已从 ${shapes.length} 个图形提取 ${st.edgeCount} 条边记录（图层筛选=${state.layer}）。`); }
    root?.querySelectorAll("[data-mode]").forEach((b) => b.classList.toggle("btn-primary", b.dataset.mode === state.mode));
    root?.querySelectorAll("[data-layer]").forEach((b) => b.classList.toggle("btn-primary", b.dataset.layer === state.layer));
  }
  root?.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.mode; render(); }));
  root?.querySelectorAll("[data-layer]").forEach((b) => b.addEventListener("click", () => { state.layer = b.dataset.layer; render(); }));
  el("lab-reset")?.addEventListener("click", () => { state = { mode: "base", layer: "ALL" }; render(); });
  render(); return { refresh: render };
}
