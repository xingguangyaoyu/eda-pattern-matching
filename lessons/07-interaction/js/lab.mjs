import { INT_SHAPES, interactPairs } from "./model.mjs";
const REF_PY = `def interact_pairs(shapes, exclude_same=True, strict=True):
    for i, a in enumerate(shapes):
        for b in shapes[i+1:]:
            if exclude_same and a["layer"] == b["layer"]: continue
            ox = min(a["x1"], b["x1"]) - max(a["x0"], b["x0"])
            oy = min(a["y1"], b["y1"]) - max(a["y0"], b["y0"])
            if (ox > 0 and oy > 0) if strict else (ox >= 0 and oy >= 0):
                yield (a["id"], b["id"])`;
export function mountLab(root, getLang) {
  let state = { exclSame: true, strict: true };
  const el = (id) => document.getElementById(id);
  function render() {
    const en = getLang() === "en";
    const pairs = interactPairs(INT_SHAPES, state.exclSame, state.strict);
    const svg = el("lab-svg");
    if (svg) {
      const sx = (x) => 48 + (x / 13) * 584, sy = (y) => 274 - (y / 7) * 224;
      const COL = { M1: "#2d685f", M2: "#3b6fa0", VIA: "#b45309" };
      const FILL = { M1: "rgba(45,104,95,0.18)", M2: "rgba(59,111,160,0.18)", VIA: "rgba(180,83,9,0.28)" };
      let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
      for (const s of INT_SHAPES) {
        const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
        g += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${FILL[s.layer]}" stroke="${COL[s.layer]}" stroke-width="2.2"/>`;
        g += `<text x="${s.id==="A"?x+8:s.id==="B"?x+w-8:x+w/2}" y="${s.id==="A"?y+h-8:s.id==="B"?y+15:y+h/2+4}" text-anchor="${s.id==="A"?"start":s.id==="B"?"end":"middle"}" font-size="11" font-weight="750" fill="${COL[s.layer]}">${s.id}·${s.layer}</text>`;
      }
      svg.innerHTML = g;
    }
    const extra = pairs.length - 3;
    const m = el("lab-metrics");
    if (m) m.innerHTML = `<div class="kpi ${extra===0?"ok":"bad"}"><b>${pairs.length}/10</b><span>${en ? "candidates" : "候选对数"}</span></div><div class="kpi ${state.exclSame?"ok":"bad"}"><b>${state.exclSame?"ON":"OFF"}</b><span>layer_a != b</span></div><div class="kpi ${state.strict?"ok":"bad"}"><b>${state.strict?"> 0":">= 0"}</b><span>interior</span></div><div class="kpi ${extra===0?"ok":"bad"}"><b>${extra}</b><span>${en ? "false hits" : "误选对数"}</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (extra === 0 ? "ok" : "bad");
      fb.textContent = en
        ? `Pairs emitted: ${pairs.map((p)=>`${p.a}-${p.b}`).join(", ")}. ${extra===0 ? "Exact match (3 true cross-layer pairs)!" : `Includes ${extra} false candidate(s)!`}`
        : `输出候选对：${pairs.map((p)=>`${p.a}-${p.b}`).join("、")}。${extra===0 ? "精确命中 3 对真实跨层交互！" : `包含 ${extra} 对误选候选！`}`;
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ exclSame: state.exclSame, strict: state.strict, pairs }, null, 2));
    root?.querySelectorAll("[data-same]").forEach((b) => b.classList.toggle("btn-primary", (b.dataset.same === "on") === state.exclSame));
    root?.querySelectorAll("[data-strict]").forEach((b) => b.classList.toggle("btn-primary", (b.dataset.strict === "on") === state.strict));
  }
  root?.querySelectorAll("[data-same]").forEach((b) => b.addEventListener("click", () => { state.exclSame = b.dataset.same === "on"; render(); }));
  root?.querySelectorAll("[data-strict]").forEach((b) => b.addEventListener("click", () => { state.strict = b.dataset.strict === "on"; render(); }));
  el("lab-reset")?.addEventListener("click", () => { state = { exclSame: true, strict: true }; render(); });
  render(); return { refresh: render };
}
