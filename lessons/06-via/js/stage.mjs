import { VIA_BOX, M1_BOX, M2_PRESETS, checkEnclosure } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
const COL = { M1: "#2d685f", M2: "#3b6fa0", VIA: "#b45309", ok: "#1e6b4a", bad: "#b42318" };
const FILL = { M1: "rgba(45,104,95,0.22)", M2: "rgba(59,111,160,0.20)", VIA: "rgba(180,83,9,0.28)" };

function isoProject(x, y, z) {
  // Centered isometric projection keeping (0..14, 0..12, z=0..1.5) inside y=[135..495]
  const ox = 345, oy = 256;
  return [ox + (x - y) * 17.5, oy + (x + y) * 8.2 - z * 58];
}
function isoPoly(box, z) {
  const pts = [
    isoProject(box.x0, box.y0, z),
    isoProject(box.x1, box.y0, z),
    isoProject(box.x1, box.y1, z),
    isoProject(box.x0, box.y1, z),
  ];
  return pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
}
function drawIsoStack(m2Box, res, en) {
  let g = `<rect x="64" y="96" width="582" height="422" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  // Ground grid
  for (let i = 0; i <= 14; i += 2) {
    const a = isoProject(i, 0, 0), b = isoProject(i, 12, 0);
    g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#dfe6dc" stroke-width="1"/>`;
  }
  for (let j = 0; j <= 12; j += 2) {
    const a = isoProject(0, j, 0), b = isoProject(14, j, 0);
    g += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#dfe6dc" stroke-width="1"/>`;
  }
  // M1 layer (z=0.35)
  g += `<polygon points="${isoPoly(M1_BOX, 0.35)}" fill="${FILL.M1}" stroke="${COL.M1}" stroke-width="2.6"/>`;
  const m1c = isoProject(2.4, 2.5, 0.35);
  g += `<rect x="${m1c[0] + 42}" y="${m1c[1] + 8}" width="110" height="22" rx="5" fill="${PAPER}" stroke="${COL.M1}" stroke-width="1.2"/>`;
  g += `<text x="${m1c[0] + 97}" y="${m1c[1] + 23}" text-anchor="middle" font-size="11.5" font-weight="750" fill="${COL.M1}">M1 · A (PASS)</text>`;
  // VIA pillar (z=0.35 -> 1.45)
  const vBot = [isoProject(VIA_BOX.x0, VIA_BOX.y0, 0.35), isoProject(VIA_BOX.x1, VIA_BOX.y0, 0.35), isoProject(VIA_BOX.x1, VIA_BOX.y1, 0.35), isoProject(VIA_BOX.x0, VIA_BOX.y1, 0.35)];
  const vTop = [isoProject(VIA_BOX.x0, VIA_BOX.y0, 1.45), isoProject(VIA_BOX.x1, VIA_BOX.y0, 1.45), isoProject(VIA_BOX.x1, VIA_BOX.y1, 1.45), isoProject(VIA_BOX.x0, VIA_BOX.y1, 1.45)];
  g += `<polygon points="${isoPoly(VIA_BOX, 0.35)}" fill="${FILL.VIA}" stroke="${COL.VIA}" stroke-width="2"/>`;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    g += `<polygon points="${vBot[i][0]},${vBot[i][1]} ${vBot[j][0]},${vBot[j][1]} ${vTop[j][0]},${vTop[j][1]} ${vTop[i][0]},${vTop[i][1]}" fill="rgba(180,83,9,0.20)" stroke="${COL.VIA}" stroke-width="1.3"/>`;
  }
  g += `<polygon points="${isoPoly(VIA_BOX, 1.45)}" fill="rgba(180,83,9,0.34)" stroke="${COL.VIA}" stroke-width="2.4"/>`;
  // M2 layer (z=1.50)
  const m2Stroke = res.m2Pass ? COL.M2 : COL.bad;
  const m2Fill = res.m2Pass ? FILL.M2 : "rgba(180,35,24,0.16)";
  g += `<polygon points="${isoPoly(m2Box, 1.50)}" fill="${m2Fill}" stroke="${m2Stroke}" stroke-width="2.8" ${res.m2Pass ? "" : 'stroke-dasharray="7 4"'}/>`;
  const m2c = isoProject(m2Box.x0 + 3.2, m2Box.y1 - 1.2, 1.50);
  g += `<rect x="${m2c[0] - 62}" y="${m2c[1] - 12}" width="124" height="22" rx="5" fill="${PAPER}" stroke="${m2Stroke}" stroke-width="1.2"/>`;
  g += `<text x="${m2c[0]}" y="${m2c[1] + 3}" text-anchor="middle" font-size="11.5" font-weight="750" fill="${m2Stroke}">M2 · C (${res.m2Pass ? "PASS" : "FAIL"})</text>`;
  g += `<text x="82" y="124" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="${MUTED}">${en ? "2.5D LAYER STACK (M1 → VIA → M2)" : "2.5D 叠层透视（M1 → VIA → M2）"}</text>`;
  return g;
}

function draw2DMargins(m2Box, res, en) {
  const sx = (x) => 90 + (x / 16) * 520, sy = (y) => 488 - (y / 14) * 356;
  let g = `<rect x="64" y="96" width="582" height="422" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 16; x += 2) {
    g += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(14)}" stroke="#e3e9e0" stroke-width="1"/><text x="${sx(x)}" y="505" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  }
  for (let y = 0; y <= 14; y += 2) {
    g += `<line x1="${sx(0)}" y1="${sy(y)}" x2="${sx(16)}" y2="${sy(y)}" stroke="#e3e9e0" stroke-width="1"/><text x="80" y="${sy(y) + 3}" text-anchor="end" font-size="10" fill="${MUTED}">${y}</text>`;
  }
  // M1
  g += `<rect x="${sx(M1_BOX.x0)}" y="${sy(M1_BOX.y1)}" width="${sx(M1_BOX.x1) - sx(M1_BOX.x0)}" height="${sy(M1_BOX.y0) - sy(M1_BOX.y1)}" rx="3" fill="${FILL.M1}" stroke="${COL.M1}" stroke-width="2.5"/>`;
  g += `<text x="${sx(M1_BOX.x0) + 8}" y="${sy(M1_BOX.y0) - 8}" font-size="11.5" font-weight="750" fill="${COL.M1}">M1 · A</text>`;
  // M2
  const m2Col = res.m2Pass ? COL.M2 : COL.bad;
  const m2Fill = res.m2Pass ? FILL.M2 : "rgba(180,35,24,0.14)";
  g += `<rect x="${sx(m2Box.x0)}" y="${sy(m2Box.y1)}" width="${sx(m2Box.x1) - sx(m2Box.x0)}" height="${sy(m2Box.y0) - sy(m2Box.y1)}" rx="3" fill="${m2Fill}" stroke="${m2Col}" stroke-width="2.6" ${res.m2Pass ? "" : 'stroke-dasharray="7 4"'}/>`;
  g += `<text x="${sx(m2Box.x1) - 56}" y="${sy(m2Box.y1) + 18}" font-size="11.5" font-weight="750" fill="${m2Col}">M2 · C</text>`;
  // VIA
  g += `<rect x="${sx(VIA_BOX.x0)}" y="${sy(VIA_BOX.y1)}" width="${sx(VIA_BOX.x1) - sx(VIA_BOX.x0)}" height="${sy(VIA_BOX.y0) - sy(VIA_BOX.y1)}" rx="2" fill="${FILL.VIA}" stroke="${COL.VIA}" stroke-width="2.6"/>`;
  g += `<text x="${sx(6)}" y="${sy(4) + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="${COL.VIA}">V</text>`;
  // Signed margin callout for M2 bottom edge
  const vy0 = sy(VIA_BOX.y0), cy0 = sy(m2Box.y0), mx = sx(6);
  g += `<line x1="${mx}" y1="${vy0}" x2="${mx}" y2="${cy0}" stroke="${res.m2.B >= 1 ? COL.ok : COL.bad}" stroke-width="2.6" stroke-dasharray="${res.m2.B < 1 ? "4 3" : ""}"/>`;
  g += `<rect x="${mx + 10}" y="${(vy0 + cy0) / 2 - 12}" width="92" height="24" rx="5" fill="${PAPER}" stroke="${res.m2.B >= 1 ? COL.ok : COL.bad}"/>`;
  g += `<text x="${mx + 56}" y="${(vy0 + cy0) / 2 + 4}" text-anchor="middle" font-size="11.5" font-weight="750" fill="${res.m2.B >= 1 ? COL.ok : COL.bad}">B = ${res.m2.B}</text>`;
  g += `<text x="82" y="120" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="${MUTED}">${en ? "2D TOP VIEW · SIGNED BOTTOM MARGIN" : "2D 俯视图 · 有符号底裕量 B"}</text>`;
  return g;
}

export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const m2 = v === "flush" ? M2_PRESETS.flush : (v === "fix" ? M2_PRESETS.fixed : M2_PRESETS.bad);
  const res = checkEnclosure(M1_BOX, m2, 1);
  const heading =
    v === "margins" ? (en ? "Four Signed Margins: L, R, B, T" : "四个有符号裕量：L / R / B / T")
    : v === "flush" ? (en ? "Counterexample: Flush Edge (B = 0) Still Fails" : "反例：底边相切（B = 0）依然违规")
    : v === "fix" ? (en ? "Shift M2 Down Over V → Both Layers Pass" : "将 M2 下移包住 V → 双层同时达标")
    : (en ? "Why Checking M1 Alone Misses a Broken Via" : "为什么只查 M1 会漏掉断路过孔");

  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 06</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${heading}</text>`;
  out += v === "stack" ? drawIsoStack(m2, res, en) : draw2DMargins(m2, res, en);

  // Right-side signed margin card
  out += `<rect x="666" y="96" width="246" height="422" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="686" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Enclosure Check (min ≥ 1)" : "包围裕量判定（要求 ≥ 1）"}</text>` +
    `<rect x="686" y="148" width="206" height="106" rx="8" fill="${PAPER}" stroke="${COL.M1}" stroke-width="1.6"/>` +
    `<text x="700" y="172" font-size="12.5" font-weight="750" fill="${COL.M1}">M1 · A — ${res.m1Pass ? "PASS" : "FAIL"}</text>` +
    `<text x="700" y="196" font-size="12" font-family="ui-monospace,monospace" fill="${INK}">L=${res.m1.L}  R=${res.m1.R}</text>` +
    `<text x="700" y="218" font-size="12" font-family="ui-monospace,monospace" fill="${INK}">B=${res.m1.B}  T=${res.m1.T}</text>` +
    `<text x="700" y="240" font-size="11.5" font-weight="700" fill="${COL.ok}">min = ${res.m1.min} ≥ 1</text>` +
    `<rect x="686" y="272" width="206" height="114" rx="8" fill="${PAPER}" stroke="${res.m2Pass ? COL.M2 : COL.bad}" stroke-width="1.8"/>` +
    `<text x="700" y="296" font-size="12.5" font-weight="750" fill="${res.m2Pass ? COL.M2 : COL.bad}">M2 · C — ${res.m2Pass ? "PASS" : "FAIL"}</text>` +
    `<text x="700" y="320" font-size="12" font-family="ui-monospace,monospace" fill="${INK}">L=${res.m2.L}  R=${res.m2.R}</text>` +
    `<text x="700" y="342" font-size="12" font-family="ui-monospace,monospace" fill="${res.m2.B >= 1 ? INK : COL.bad}">B=${res.m2.B}  T=${res.m2.T}</text>` +
    `<text x="700" y="366" font-size="11.5" font-weight="700" fill="${res.m2Pass ? COL.ok : COL.bad}">min = ${res.m2.min} ${res.m2Pass ? "≥" : "<"} 1</text>` +
    `<text x="686" y="420" font-size="11.5" font-family="ui-monospace,monospace" fill="${MUTED}">L = v.x0 − m.x0</text>` +
    `<text x="686" y="439" font-size="11.5" font-family="ui-monospace,monospace" fill="${MUTED}">R = m.x1 − v.x1</text>` +
    `<text x="686" y="458" font-size="11.5" font-family="ui-monospace,monospace" fill="${MUTED}">B = v.y0 − m.y0</text>` +
    `<text x="686" y="477" font-size="11.5" font-family="ui-monospace,monospace" fill="${MUTED}">T = m.y1 − v.y1</text>`;
  return out;
}
