import { REGION_SHAPES, checkWidth } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const rules = v === "layer" ? { M1: 2, M2: 1 } : { M1: 2, M2: 2 };
  const items = checkWidth(REGION_SHAPES, rules, false);
  const sx = (x) => 84 + (x / 10) * 556, sy = (y) => 488 - (y / 9) * 360;
  const title =
    v === "formula" ? (en ? "Shortest Side min(w, h) Flags Skinny R1" : "最短边 min(w, h) 捕获细长 R1（面积 8 仍违规）")
    : v === "layer" ? (en ? "Per-Layer Rules: M1 = 2, M2 = 1 → R3 Passes" : "按层查表：M1=2、M2=1 时 R3 合法通过")
    : v === "handoff" ? (en ? "Test Area Bug & Per-Layer Rules Below" : "到下方实验台对比面积误判与按层阈值")
    : (en ? "Counterintuitive: Large Area Does Not Equal Legal Width" : "反直觉：面积 8 的 R1 为何反而输给面积 4 的 R2？");

  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 03</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="600" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 10; x += 2) out += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(8)}" stroke="#e3e9e0"/><text x="${sx(x)}" y="505" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  for (let y = 0; y <= 8; y += 2) out += `<line x1="${sx(0)}" y1="${sy(y)}" x2="${sx(10)}" y2="${sy(y)}" stroke="#e3e9e0"/><text x="74" y="${sy(y)+3}" text-anchor="end" font-size="10" fill="${MUTED}">${y}</text>`;
  for (const r of items) {
    const x = sx(r.x0), y = sy(r.y1), w = sx(r.x1)-x, h = sy(r.y0)-y;
    const stroke = r.pass ? (r.layer === "M2" ? "#3b6fa0" : "#2d685f") : "#b42318";
    const fill = r.pass ? (r.layer === "M2" ? "#e7eff8" : "#e6efe7") : "rgba(180,35,24,0.14)";
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="2.6" ${r.pass ? "" : 'stroke-dasharray="7 4"'}/>`;
    out += `<text x="${x+w/2}" y="${y-10}" text-anchor="middle" font-size="12" font-weight="750" fill="${stroke}">${r.id} · ${r.layer} (${r.w}×${r.h}, area=${r.area}) → ${r.pass ? "PASS" : "FAIL"}</text>`;
  }
  out += `<rect x="684" y="96" width="228" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="702" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Width Rule Check" : "最小宽度判定"}</text>` +
    `<text x="702" y="164" font-size="12" font-family="ui-monospace,monospace" fill="#2d685f">M1 min_w = ${rules.M1}</text>` +
    `<text x="702" y="186" font-size="12" font-family="ui-monospace,monospace" fill="#3b6fa0">M2 min_w = ${rules.M2}</text>` +
    `<line x1="702" y1="208" x2="892" y2="208" stroke="${LINE}"/>` +
    items.map((r, i) => `<text x="702" y="${242+i*56}" font-size="12.5" font-weight="750" fill="${r.pass ? "#1e6b4a" : "#b42318"}">${r.id} (${r.layer}): min=${r.metric} ${r.pass ? "≥" : "<"} ${r.lim}</text><text x="702" y="${262+i*56}" font-size="11" fill="${MUTED}">area=${r.area} · ${r.pass ? "PASS" : "FAIL"}</text>`).join("");
  return out;
}
