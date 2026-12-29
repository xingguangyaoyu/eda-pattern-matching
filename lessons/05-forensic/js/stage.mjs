import { FORENSIC_SHAPES } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const sx = (x) => 84 + (x / 11) * 536, sy = (y) => 462 - (y / 6) * 280;
  const title =
    v === "dup_fp" ? (en ? "Audit Rows: Duplicate #2 & False Positive #3" : "逐条核查：#2 重复标记 · #3 误报")
    : v === "missed" ? (en ? "Silent Miss: A–B (gap = 1 < 2) Omitted!" : "致命漏报：A–B 间距为 1，报告竟未列出")
    : v === "handoff" ? (en ? "Complete the Forensic Checklist Below" : "到下方审计清单完成签核复核")
    : (en ? "Can You Trust a Clean-Looking 3-Row Report?" : "看似规整的“3 条违规”报告真的可信吗？");
  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 05</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="580" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 10; x += 2) out += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(5)}" stroke="#e3e9e0"/><text x="${sx(x)}" y="484" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  for (const s of FORENSIC_SHAPES) {
    const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
    const isA = s.id === "A";
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${isA ? "rgba(180,35,24,0.14)" : "#e6efe7"}" stroke="${isA ? "#b42318" : "#2d685f"}" stroke-width="2.6"/>`;
    out += `<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="13" font-weight="750" fill="${isA ? "#b42318" : "#2d685f"}">${s.id}</text>`;
  }
  if (v === "missed" || v === "handoff") {
    out += `<rect x="${sx(1)}" y="${sy(4)}" width="${sx(2)-sx(1)}" height="${sy(0)-sy(4)}" fill="rgba(180,35,24,0.28)" stroke="#b42318" stroke-width="2" stroke-dasharray="5 3"/>` +
      `<text x="${sx(1.5)}" y="${sy(4.35)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#b42318">MISSED! gap=1</text>`;
  }
  if (v === "dup_fp") {
    out += `<line x1="${sx(5)}" y1="${sy(2)}" x2="${sx(8)}" y2="${sy(2)}" stroke="#1e6b4a" stroke-width="3"/>` +
      `<text x="${sx(6.5)}" y="${sy(2.4)}" text-anchor="middle" font-size="11.5" font-weight="750" fill="#1e6b4a">gap=3 ≥ 2 (OK!)</text>`;
  }
  const rows = [
    ["#1", "MIN_WIDTH A (1<2)", v === "intro" ? "?" : "VALID", "#1e6b4a"],
    ["#2", "MIN_WIDTH A (1<2)", v === "intro" ? "?" : "DUP", "#b45309"],
    ["#3", "MIN_SPACE B-C (3/2)", v === "intro" ? "?" : "FALSE+", "#b42318"],
    ["??", "MIN_SPACE A-B (1<2)", (v === "missed" || v === "handoff") ? "MISSED" : "—", "#b42318"],
  ];
  out += `<rect x="664" y="96" width="248" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="682" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Submitted Report" : "待审计报告"}</text>` +
    rows.map(([id, msg, tag, c], i) => `<rect x="680" y="${152+i*64}" width="216" height="52" rx="7" fill="${PAPER}" stroke="${c}" stroke-width="1.4"/><text x="692" y="${174+i*64}" font-size="11.5" font-family="ui-monospace,monospace" font-weight="750" fill="${INK}">${id} ${msg}</text><text x="692" y="${194+i*64}" font-size="11" font-weight="800" fill="${c}">${tag}</text>`).join("");
  return out;
}
