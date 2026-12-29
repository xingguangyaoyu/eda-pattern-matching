import { VIA, boolMetrics } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const mx1 = v === "fix" ? 8 : 7;
  const m = { x0: 2, y0: 2, x1: mx1, y1: 8 };
  const bm = boolMetrics(VIA, m);
  const sx = (x) => 86 + (x / 10) * 540, sy = (y) => 482 - (y / 9) * 356;
  const title =
    v === "residual" ? (en ? "Hatched Crimson Deficit: VIA \\ M = 4 (FAIL)" : "红斜线残差证明：VIA \\ M 面积 = 4（违规）")
    : v === "fix" ? (en ? "Extend M.x1 to 8 → Residual = 0 (PASS)" : "将 M 右界扩至 8 → 残差归零（合法证明）")
    : v === "handoff" ? (en ? "Explore AND / OR / XOR / AND-NOT Below" : "到下方切换四种布尔运算并滑移右边界")
    : (en ? "Layered Boolean Algebra: AND / OR / XOR / AND-NOT" : "分层布尔运算：AND / OR / XOR / AND-NOT");

  let out = `<defs><pattern id="errHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#b42318" stroke-width="3.2"/></pattern></defs>` +
    `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 08</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="600" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 10; x += 2) out += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(9)}" stroke="#e3e9e0"/><text x="${sx(x)}" y="502" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  // Metal M
  out += `<rect x="${sx(m.x0)}" y="${sy(m.y1)}" width="${sx(m.x1)-sx(m.x0)}" height="${sy(m.y0)-sy(m.y1)}" rx="3" fill="rgba(45,104,95,0.20)" stroke="#2d685f" stroke-width="2.6"/>` +
    `<text x="${sx(m.x0)+10}" y="${sy(m.y1)+20}" font-size="12" font-weight="750" fill="#2d685f">M1 · M (x1=${mx1})</text>`;
  // Via V
  out += `<rect x="${sx(VIA.x0)}" y="${sy(VIA.y1)}" width="${sx(VIA.x1)-sx(VIA.x0)}" height="${sy(VIA.y0)-sy(VIA.y1)}" rx="2" fill="rgba(180,83,9,0.22)" stroke="#b45309" stroke-width="2.5"/>`;
  // Hatched crimson deficit V \ M when mx1 < 8
  if (bm.AND_NOT > 0) {
    out += `<rect x="${sx(mx1)}" y="${sy(VIA.y1)}" width="${sx(VIA.x1)-sx(mx1)}" height="${sy(VIA.y0)-sy(VIA.y1)}" fill="url(#errHatch)" stroke="#b42318" stroke-width="2.6"/>` +
      `<rect x="${sx(VIA.x1)+10}" y="${sy(5.4)-12}" width="110" height="24" rx="5" fill="${PAPER}" stroke="#b42318"/>` +
      `<text x="${sx(VIA.x1)+65}" y="${sy(5.4)+4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b42318">V\\M = ${bm.AND_NOT}!</text>`;
  } else {
    out += `<rect x="${sx(VIA.x0)+34}" y="${sy(5.4)-12}" width="122" height="24" rx="5" fill="${PAPER}" stroke="#1e6b4a"/>` +
      `<text x="${sx(VIA.x0)+95}" y="${sy(5.4)+4}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#1e6b4a">V\\M = 0 (OK!)</text>`;
  }
  out += `<rect x="684" y="96" width="228" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="702" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Boolean Areas" : "布尔面积统计"}</text>` +
    `<text x="702" y="166" font-size="12.5" font-family="ui-monospace,monospace" fill="#2d685f">AND  (V∩M): ${bm.AND}</text>` +
    `<text x="702" y="194" font-size="12.5" font-family="ui-monospace,monospace" fill="${INK}">OR   (V∪M): ${bm.OR}</text>` +
    `<text x="702" y="222" font-size="12.5" font-family="ui-monospace,monospace" fill="#3b6fa0">XOR  (V⊕M): ${bm.XOR}</text>` +
    `<rect x="700" y="246" width="196" height="58" rx="8" fill="${PAPER}" stroke="${bm.legal ? "#1e6b4a" : "#b42318"}" stroke-width="2"/>` +
    `<text x="712" y="271" font-size="12.5" font-family="ui-monospace,monospace" font-weight="800" fill="${bm.legal ? "#1e6b4a" : "#b42318"}">V \\ M = ${bm.AND_NOT}</text>` +
    `<text x="712" y="292" font-size="11.5" font-weight="700" fill="${bm.legal ? "#1e6b4a" : "#b42318"}">${bm.legal ? "LEGAL COVERAGE" : "DEFICIT — FAIL"}</text>`;
  return out;
}
