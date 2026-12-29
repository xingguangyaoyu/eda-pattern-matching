import { INT_SHAPES, interactPairs } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
const COL = { M1: "#2d685f", M2: "#3b6fa0", VIA: "#b45309" };
const FILL = { M1: "rgba(45,104,95,0.18)", M2: "rgba(59,111,160,0.18)", VIA: "rgba(180,83,9,0.28)" };
export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const pairs = interactPairs(INT_SHAPES, true, true);
  const sx = (x) => 78 + (x / 13) * 562, sy = (y) => 478 - (y / 7) * 336;
  const title =
    v === "same" ? (en ? "Filter 1: Same-Layer Overlap A–B Excluded" : "过滤 1：同层重叠 A–B（同属 M1）不入候选")
    : v === "touch" ? (en ? "Filter 2: Edge-Touching A–C (ox = 0) Excluded" : "过滤 2：擦边相切 A–C（ox = 0）不是内点重叠")
    : v === "handoff" ? (en ? "Toggle Filters to Catch False Candidates Below" : "到下方开关两条铁律，看误选候选如何冒出")
    : (en ? "5 Shapes → 10 Pairs → Only 3 Cross-Layer Hits" : "5 个图形共 10 对 → 仅 3 对严格跨层交互");
  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 07</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="600" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 12; x += 2) out += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(6.5)}" stroke="#e3e9e0"/><text x="${sx(x)}" y="498" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  for (const s of INT_SHAPES) {
    const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${FILL[s.layer]}" stroke="${COL[s.layer]}" stroke-width="2.4"/>`;
    const lx = s.id === "A" ? x + 10 : s.id === "B" ? x + w - 10 : x + w/2;
    const ly = s.id === "A" ? y + h - 10 : s.id === "B" ? y + 18 : y + h/2 + 4;
    out += `<text x="${lx}" y="${ly}" text-anchor="${s.id==="A"?"start":s.id==="B"?"end":"middle"}" font-size="12" font-weight="750" fill="${COL[s.layer]}">${s.id}·${s.layer}</text>`;
  }
  if (v === "touch") {
    out += `<line x1="${sx(6)}" y1="${sy(1.5)}" x2="${sx(6)}" y2="${sy(5.4)}" stroke="#b42318" stroke-width="3.5" stroke-dasharray="5 3"/>` +
      `<rect x="${sx(6)-54}" y="${sy(5.8)-10}" width="108" height="22" rx="5" fill="${PAPER}" stroke="#b42318"/><text x="${sx(6)}" y="${sy(5.8)+5}" text-anchor="middle" font-size="11" font-weight="800" fill="#b42318">x=6 (ox = 0)</text>`;
  }
  if (v === "same") {
    out += `<rect x="${sx(4)}" y="${sy(5)}" width="${sx(6)-sx(4)}" height="${sy(2)-sy(5)}" fill="rgba(180,35,24,0.16)" stroke="#b42318" stroke-width="2" stroke-dasharray="5 3"/>`;
  }
  out += `<rect x="684" y="96" width="228" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="702" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Valid Candidates" : "合法候选对 (3/10)"}</text>` +
    pairs.map((p, i) => `<rect x="700" y="${152+i*48}" width="196" height="38" rx="6" fill="${PAPER}" stroke="#1e6b4a"/><text x="712" y="${175+i*48}" font-size="12" font-family="ui-monospace,monospace" font-weight="750" fill="#1e6b4a">${p.a}(${p.la}) × ${p.b}(${p.lb}) area=${p.area}</text>`).join("") +
    `<line x1="702" y1="312" x2="892" y2="312" stroke="${LINE}"/>` +
    `<text x="702" y="340" font-size="11.5" font-weight="700" fill="#b42318">✗ A–B: same layer M1</text>` +
    `<text x="702" y="366" font-size="11.5" font-weight="700" fill="#b42318">✗ A–C: touch only (ox=0)</text>` +
    `<text x="702" y="392" font-size="11.5" fill="${MUTED}">✗ D: disjoint from all</text>`;
  return out;
}
