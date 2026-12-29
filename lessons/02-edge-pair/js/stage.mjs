import { BASE_SHAPES, facingPairs } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const minSpace = 2;
  const pairs = facingPairs(BASE_SHAPES, minSpace, true);
  const sx = (x) => 80 + (x / 13) * 560, sy = (y) => 492 - (y / 12) * 365;
  const title =
    v === "overlap" ? (en ? "Positive Y-Overlap Confirms A–B Violation" : "正投影重叠确认 A–B 间距违规（gap = 1 < 2）")
    : v === "corner" ? (en ? "Counterexample: Diagonal C Has No Y-Overlap" : "反例：斜上方 C 的 Y 投影不重叠（误报拦截）")
    : v === "handoff" ? (en ? "Toggle Y-Overlap & Min Space Below" : "到下方实验台开关重叠检查与间距阈值")
    : (en ? "Find Same-Layer Opposite Facing Edge Pairs" : "寻找同层、相对且正面对视的边对");

  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 02</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="600" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 12; x += 2) out += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(11)}" stroke="#e3e9e0"/><text x="${sx(x)}" y="508" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  for (let y = 0; y <= 10; y += 2) out += `<line x1="${sx(0)}" y1="${sy(y)}" x2="${sx(12)}" y2="${sy(y)}" stroke="#e3e9e0"/><text x="72" y="${sy(y)+3}" text-anchor="end" font-size="10" fill="${MUTED}">${y}</text>`;

  // Highlight A-B overlap band
  if (v === "overlap" || v === "facing" || v === "handoff") {
    out += `<rect x="${sx(6)}" y="${sy(6)}" width="${sx(7)-sx(6)}" height="${sy(3)-sy(6)}" fill="rgba(180,35,24,0.22)" stroke="#b42318" stroke-width="2" stroke-dasharray="4 3"/>`;
    out += `<text x="${sx(6.5)}" y="${sy(4.5)+4}" text-anchor="middle" font-size="11" font-weight="800" fill="#b42318">gap=1</text>`;
  }
  if (v === "corner") {
    out += `<line x1="${sx(6)}" y1="${sy(6)}" x2="${sx(7)}" y2="${sy(7)}" stroke="#b45309" stroke-width="2.5" stroke-dasharray="5 4"/>`;
    out += `<rect x="${sx(6.5)-58}" y="${sy(6.8)-12}" width="116" height="22" rx="5" fill="${PAPER}" stroke="#b45309"/>`;
    out += `<text x="${sx(6.5)}" y="${sy(6.8)+3}" text-anchor="middle" font-size="11" font-weight="750" fill="#b45309">ov_y = -1 (skip!)</text>`;
  }
  for (const s of BASE_SHAPES) {
    const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1) - x, h = sy(s.y0) - y;
    const isC = s.id === "C" && v === "corner";
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${isC ? "#fff4e5" : "#e6efe7"}" stroke="${isC ? "#b45309" : "#2d685f"}" stroke-width="2.5"/>`;
    out += `<text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" font-size="13.5" font-weight="750" fill="${isC ? "#b45309" : "#2d685f"}">${s.id} · M1</text>`;
  }
  out += `<rect x="684" y="96" width="228" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="702" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Facing Pair Rules" : "边对间距判定"}</text>` +
    `<text x="702" y="164" font-size="12" font-family="ui-monospace,monospace" fill="#2d685f">layer_a == layer_b</text>` +
    `<text x="702" y="188" font-size="12" font-family="ui-monospace,monospace" fill="#2d685f">ov_y = min(y1)-max(y0) &gt; 0</text>` +
    `<text x="702" y="212" font-size="12" font-family="ui-monospace,monospace" fill="#b42318">gap &lt; min_space (2)</text>` +
    `<line x1="702" y1="234" x2="892" y2="234" stroke="${LINE}"/>` +
    `<text x="702" y="264" font-size="12.5" font-weight="750" fill="#b42318">A ↔ B: gap=1, ov=3</text>` +
    `<text x="702" y="286" font-size="11.5" fill="#b42318">${en ? "→ VIOLATION (1 < 2)" : "→ 违规 (1 < 2)"}</text>` +
    `<text x="702" y="324" font-size="12.5" font-weight="750" fill="#1e6b4a">A ↔ C: ov_y = -1</text>` +
    `<text x="702" y="346" font-size="11.5" fill="#1e6b4a">${en ? "→ NOT facing (skip)" : "→ 非相对边对（跳过）"}</text>` +
    `<text x="702" y="388" font-size="11.5" fill="${MUTED}">${en ? `Active pairs: ${pairs.length}` : `真实违规对数：${pairs.length}`}</text>`;
  return out;
}
