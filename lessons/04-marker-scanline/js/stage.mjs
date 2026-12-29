import { SWEEP_SHAPES, runSweep } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const xCur = v === "why" ? 3 : v === "sweep" ? 10 : 16;
  const res = runSweep(SWEEP_SHAPES, 2, xCur);
  const actIds = new Set(res.active.map((a) => a.id));
  const sx = (x) => 80 + (x / 17) * 566, sy = (y) => 480 - (y / 8) * 340;
  const title =
    v === "sweep" ? (en ? "Sweep Line x = 10: S1 Already Expired!" : "扫描线推至 x = 10：S1 早已退场，省去无效比较")
    : v === "marker" ? (en ? "Canonical Markers Emitted: S1–S2 & S3–S4" : "吐出规范 Marker：S1–S2 与 S3–S4")
    : v === "handoff" ? (en ? "Scrub the Amber Sweep Line Below" : "到下方拖动琥珀色扫描线实时观察活跃集")
    : (en ? "Why All-Pairs Checking Fails at Full-Chip Scale" : "为什么百万矩形不能做两两比较？引入扫描线");

  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 04</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="600" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>`;
  for (let x = 0; x <= 16; x += 2) out += `<line x1="${sx(x)}" y1="${sy(0)}" x2="${sx(x)}" y2="${sy(7)}" stroke="#e3e9e0"/><text x="${sx(x)}" y="498" text-anchor="middle" font-size="10" fill="${MUTED}">${x}</text>`;
  for (const s of SWEEP_SHAPES) {
    const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1)-x, h = sy(s.y0)-y;
    const isAct = actIds.has(s.id);
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${isAct ? "rgba(217,119,6,0.18)" : "#e6efe7"}" stroke="${isAct ? "#b45309" : "#2d685f"}" stroke-width="${isAct ? "3" : "2"}"/>`;
    out += `<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" font-size="13" font-weight="750" fill="${isAct ? "#b45309" : "#2d685f"}">${s.id}</text>`;
  }
  for (const mk of res.markers) {
    const [x0,y0,x1,y1] = mk.box;
    out += `<rect x="${sx(x0)}" y="${sy(y1)}" width="${sx(x1)-sx(x0)}" height="${sy(y0)-sy(y1)}" fill="rgba(180,35,24,0.28)" stroke="#b42318" stroke-width="2" stroke-dasharray="4 2"/>`;
  }
  // Amber sweep line
  out += `<line x1="${sx(xCur)}" y1="112" x2="${sx(xCur)}" y2="482" stroke="#d97706" stroke-width="3.2" stroke-dasharray="8 4"/>` +
    `<rect x="${sx(xCur)-30}" y="102" width="60" height="20" rx="5" fill="#d97706"/>` +
    `<text x="${sx(xCur)}" y="116" text-anchor="middle" font-size="10.5" font-weight="800" fill="#fff">x = ${xCur}</text>`;

  out += `<rect x="684" y="96" width="228" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="702" y="130" font-size="13.5" font-weight="750" fill="${INK}">${en ? "Sweep State" : "扫描线状态"}</text>` +
    `<text x="702" y="164" font-size="12" fill="#b45309" font-weight="700">Active: [${res.active.map((a)=>a.id).join(", ") || "empty"}]</text>` +
    `<text x="702" y="190" font-size="12" fill="#2d685f">${en ? "Pair checks" : "实际比较"}: ${res.checks} / ${res.naive}</text>` +
    `<text x="702" y="216" font-size="12" fill="#b42318">${en ? "Markers" : "已吐出 Marker"}: ${res.markers.length}</text>` +
    `<line x1="702" y1="238" x2="892" y2="238" stroke="${LINE}"/>` +
    `<text x="702" y="264" font-size="11" font-family="ui-monospace,monospace" fill="${MUTED}">close = x1 + min_space</text>` +
    res.markers.map((mk, i) => `<rect x="700" y="${288+i*54}" width="196" height="44" rx="6" fill="${PAPER}" stroke="#b42318"/><text x="710" y="${307+i*54}" font-size="11" font-family="ui-monospace,monospace" font-weight="750" fill="#b42318">${mk.rule} ${mk.pair.join("–")}</text><text x="710" y="${324+i*54}" font-size="10.5" font-family="ui-monospace,monospace" fill="${INK}">box=${JSON.stringify(mk.box)} (${mk.measured}&lt;${mk.limit})</text>`).join("");
  return out;
}
