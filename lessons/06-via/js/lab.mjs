import { VIA_BOX, M1_BOX, checkEnclosure } from "./model.mjs";
const REF_PY = `def margins(metal, via):
    L = via["x0"] - metal["x0"]
    R = metal["x1"] - via["x1"]
    B = via["y0"] - metal["y0"]
    T = metal["y1"] - via["y1"]
    return {"L": L, "R": R, "B": B, "T": T, "min": min(L, R, B, T)}`;

const iso = (x, y, z) => [330 + (x - y) * 12.2, 138 + (x + y) * 5.8 - z * 42];
const poly = (b, z) => [iso(b.x0, b.y0, z), iso(b.x1, b.y0, z), iso(b.x1, b.y1, z), iso(b.x0, b.y1, z)].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

export function mountLab(root, getLang) {
  let state = { view: "2d", dy: 0, req: 1 };
  const el = (id) => document.getElementById(id);

  function render() {
    const en = getLang() === "en";
    const m2 = { id: "C", layer: "M2", x0: 4, y0: 8 + state.dy, x1: 14, y1: 12 + state.dy };
    const res = checkEnclosure(M1_BOX, m2, state.req, VIA_BOX);
    const svg = el("lab-svg");
    if (svg) {
      if (state.view === "2.5d") {
        let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
        for (let i = 0; i <= 14; i += 2) {
          const a = iso(i, 0, 0), b = iso(i, 12, 0);
          g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#e5ebe3" stroke-width="1"/>`;
        }
        for (let j = 0; j <= 12; j += 2) {
          const a = iso(0, j, 0), b = iso(14, j, 0);
          g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#e5ebe3" stroke-width="1"/>`;
        }
        g += `<polygon points="${poly(M1_BOX, 0.3)}" fill="rgba(45,104,95,0.22)" stroke="#2d685f" stroke-width="2.2"/>`;
        g += `<polygon points="${poly(VIA_BOX, 0.3)}" fill="rgba(180,83,9,0.25)" stroke="#b45309" stroke-width="1.8"/>`;
        const vb = [iso(5,3,0.3), iso(7,3,0.3), iso(7,5,0.3), iso(5,5,0.3)];
        const vt = [iso(5,3,1.3), iso(7,3,1.3), iso(7,5,1.3), iso(5,5,1.3)];
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4;
          g += `<polygon points="${vb[i][0]},${vb[i][1]} ${vb[j][0]},${vb[j][1]} ${vt[j][0]},${vt[j][1]} ${vt[i][0]},${vt[i][1]}" fill="rgba(180,83,9,0.2)" stroke="#b45309" stroke-width="1"/>`;
        }
        g += `<polygon points="${poly(VIA_BOX, 1.3)}" fill="rgba(180,83,9,0.36)" stroke="#b45309" stroke-width="2"/>`;
        const mc = res.m2Pass ? "#3b6fa0" : "#b42318";
        g += `<polygon points="${poly(m2, 1.35)}" fill="${res.m2Pass ? "rgba(59,111,160,0.22)" : "rgba(180,35,24,0.16)"}" stroke="${mc}" stroke-width="2.4" ${res.m2Pass ? "" : 'stroke-dasharray="6 3"'}/>`;
        g += `<text x="20" y="24" font-size="11" font-family="ui-monospace,monospace" font-weight="700" fill="#5c706a">2.5D STACK · M1 (z=0.3) → VIA → M2 (y0=${m2.y0})</text>`;
        svg.innerHTML = g;
      } else {
        const sx = (x) => 56 + (x / 16) * 570, sy = (y) => 278 - (y / 14) * 244;
        let g = `<rect width="680" height="320" fill="#fcfcf8"/>`;
        for (let x = 0; x <= 16; x += 2) g += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(14)}" stroke="#e6ebe3"/><text x="${sx(x)}" y="294" text-anchor="middle" font-size="10" fill="#5c706a">${x}</text>`;
        for (let y = 0; y <= 14; y += 2) g += `<line x1="${sx(0)}" y1="${sy(y)}" x2="${sx(16)}" y2="${sy(y)}" stroke="#e6ebe3"/><text x="44" y="${sy(y)+3}" text-anchor="end" font-size="10" fill="#5c706a">${y}</text>`;
        g += `<rect x="${sx(M1_BOX.x0)}" y="${sy(M1_BOX.y1)}" width="${sx(M1_BOX.x1)-sx(M1_BOX.x0)}" height="${sy(M1_BOX.y0)-sy(M1_BOX.y1)}" rx="3" fill="rgba(45,104,95,0.22)" stroke="#2d685f" stroke-width="2.2"/>`;
        const mc = res.m2Pass ? "#3b6fa0" : "#b42318";
        g += `<rect x="${sx(m2.x0)}" y="${sy(m2.y1)}" width="${sx(m2.x1)-sx(m2.x0)}" height="${sy(m2.y0)-sy(m2.y1)}" rx="3" fill="${res.m2Pass ? "rgba(59,111,160,0.20)" : "rgba(180,35,24,0.16)"}" stroke="${mc}" stroke-width="2.4" ${res.m2Pass ? "" : 'stroke-dasharray="6 3"'}/>`;
        g += `<rect x="${sx(VIA_BOX.x0)}" y="${sy(VIA_BOX.y1)}" width="${sx(VIA_BOX.x1)-sx(VIA_BOX.x0)}" height="${sy(VIA_BOX.y0)-sy(VIA_BOX.y1)}" rx="2" fill="rgba(180,83,9,0.28)" stroke="#b45309" stroke-width="2.2"/>`;
        g += `<text x="${sx(6)}" y="${sy(4)+4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b45309">V</text>`;
        g += `<text x="56" y="22" font-size="11" font-family="ui-monospace,monospace" font-weight="700" fill="#5c706a">2D VIEW · M2 y=[${m2.y0},${m2.y1}] · B=${res.m2.B}</text>`;
        svg.innerHTML = g;
      }
    }
    const m = el("lab-metrics");
    if (m) m.innerHTML =
      `<div class="kpi ${res.m1Pass ? "ok" : "bad"}"><b>${res.m1.min}</b><span>M1 min (${res.m1Pass ? "PASS" : "FAIL"})</span></div>` +
      `<div class="kpi ${res.m2Pass ? "ok" : "bad"}"><b>${res.m2.min}</b><span>M2 min (${res.m2Pass ? "PASS" : "FAIL"})</span></div>` +
      `<div class="kpi"><b>${res.m2.B}</b><span>M2 B margin</span></div>` +
      `<div class="kpi ${res.pass ? "ok" : "bad"}"><b>${res.pass ? "OK" : "DRC"}</b><span>${en ? "verdict" : "总判定"}</span></div>`;
    const fb = el("lab-feedback");
    if (fb) {
      fb.className = "lab-feedback " + (res.pass ? "ok" : "bad");
      fb.textContent = res.pass
        ? (en ? `Both M1 and M2 enclose V with min margin ≥ ${state.req} (M1=${res.m1.min}, M2=${res.m2.min}).` : `M1 与 M2 均满足最小包围 ≥ ${state.req}（M1=${res.m1.min}，M2=${res.m2.min}）。`)
        : (en ? `Violation! M2 margins (L=${res.m2.L}, R=${res.m2.R}, B=${res.m2.B}, T=${res.m2.T}) < ${state.req}. Slide M2 down.` : `违规！M2 裕量 (L=${res.m2.L}, R=${res.m2.R}, B=${res.m2.B}, T=${res.m2.T}) 未达到 ${state.req}。继续下移 M2。`);
    }
    el("lab-py") && (el("lab-py").textContent = REF_PY);
    el("lab-json") && (el("lab-json").textContent = JSON.stringify({ view: state.view, dy: state.dy, req: state.req, m1: res.m1, m2: res.m2, pass: res.pass }, null, 2));
    root?.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("btn-primary", b.dataset.view === state.view));
    const dyEl = el("lab-dy"), reqEl = el("lab-req");
    if (dyEl) dyEl.value = String(state.dy);
    if (el("lab-dy-val")) el("lab-dy-val").textContent = `${state.dy >= 0 ? "+" : ""}${state.dy}`;
    if (reqEl) reqEl.value = String(state.req);
    if (el("lab-req-val")) el("lab-req-val").textContent = String(state.req);
  }

  root?.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.view; render(); }));
  root?.querySelectorAll("[data-preset]").forEach((b) => b.addEventListener("click", () => { state.dy = Number(b.dataset.preset); render(); }));
  el("lab-dy")?.addEventListener("input", (e) => { state.dy = Number(e.target.value); render(); });
  el("lab-req")?.addEventListener("input", (e) => { state.req = Number(e.target.value); render(); });
  el("lab-reset")?.addEventListener("click", () => { state = { view: "2d", dy: 0, req: 1 }; render(); });
  render();
  return { refresh: render };
}
