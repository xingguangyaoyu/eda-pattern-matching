import { BASE_SHAPES, ABUT_SHAPES, stats } from "./model.mjs";
const INK = "#112320", MUTED = "#5c706a", LINE = "#d7e0d6", PAPER = "#fcfcf8";
const LCOL = { M1: "#2d685f", M2: "#3b6fa0", VIA: "#b45309" }, LFILL = { M1: "#e6efe7", M2: "#e7eff8", VIA: "#fff4e5" };
const DCOL = { bottom: "#2d685f", top: "#3b6fa0", left: "#b45309", right: "#a63a2c" };

export function renderScene(scene, time, state, data) {
  const en = data?.lang === "en", v = scene.view || scene.key;
  const shapes = v === "shared" ? ABUT_SHAPES : BASE_SHAPES;
  const st = stats(shapes);
  const maxX = v === "shared" ? 10 : 18, maxY = v === "shared" ? 5 : 14;
  const sx = (x) => 78 + (x / maxX) * 580, sy = (y) => 500 - (y / maxY) * 380;
  const title =
    v === "shared" ? (en ? "Shared Edges Stay Separate (8, Not 7)" : "反例：共享边绝不合并（8 条，不是 7 条）")
    : v === "fields" ? (en ? "Four Color-Coded Edge Records per Rectangle" : "四条带颜色与归属的边记录字段")
    : v === "handoff" ? (en ? "Per-Layer Breakdown & Edge Filter Lab Below" : "按层统计与下方边记录筛选实验")
    : (en ? "Checkers See Edge Records, Not Solid Blocks" : "检查器看到的是边记录，不是实心矩形");

  let out = `<rect width="960" height="640" fill="${PAPER}"/>` +
    `<text x="48" y="42" font-size="11.5" font-family="ui-monospace,Consolas,monospace" font-weight="700" fill="#2d685f" letter-spacing="1.2">PATTERN MATCHING · 01</text>` +
    `<text x="48" y="68" font-size="22" font-weight="750" fill="${INK}">${title}</text>` +
    `<rect x="64" y="96" width="612" height="420" rx="10" fill="#f5f7f2" stroke="${LINE}"/>`;

  for (const s of shapes) {
    const x = sx(s.x0), y = sy(s.y1), w = sx(s.x1) - x, h = sy(s.y0) - y;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${LFILL[s.layer]}" stroke="${LCOL[s.layer]}" stroke-width="${v === "fields" ? "1.4" : "2.5"}"/>`;
    if (v === "fields" && s.id === "A") {
      // Highlight A's 4 color-coded edges with direction tags
      out += `<line x1="${x}" y1="${y+h}" x2="${x+w}" y2="${y+h}" stroke="${DCOL.bottom}" stroke-width="5"/>` +
             `<text x="${x+w/2}" y="${y+h+18}" text-anchor="middle" font-size="11" font-weight="750" fill="${DCOL.bottom}">bottom · H @ y=2 [2,10]</text>` +
             `<line x1="${x}" y1="${y}" x2="${x+w}" y2="${y}" stroke="${DCOL.top}" stroke-width="5"/>` +
             `<text x="${x+w/2}" y="${y-8}" text-anchor="middle" font-size="11" font-weight="750" fill="${DCOL.top}">top · H @ y=6 [2,10]</text>` +
             `<line x1="${x}" y1="${y}" x2="${x}" y2="${y+h}" stroke="${DCOL.left}" stroke-width="5"/>` +
             `<text x="${x-6}" y="${y+h/2+4}" text-anchor="end" font-size="11" font-weight="750" fill="${DCOL.left}">L @2</text>` +
             `<line x1="${x+w}" y1="${y}" x2="${x+w}" y2="${y+h}" stroke="${DCOL.right}" stroke-width="5"/>` +
             `<text x="${x+w+6}" y="${y+h/2+4}" text-anchor="start" font-size="11" font-weight="750" fill="${DCOL.right}">R @10</text>`;
    }
    const lx = s.id === "A" ? x + 12 : x + w / 2, ly = s.id === "A" ? y + h - 10 : y + h / 2 + 5;
    out += `<text x="${lx}" y="${ly}" text-anchor="${s.id === "A" ? "start" : "middle"}" font-size="14" font-weight="750" fill="${LCOL[s.layer]}">${s.id} · ${s.layer}</text>`;
  }

  if (v === "shared") {
    const x4 = sx(4);
    out += `<line x1="${x4 - 4}" y1="${sy(3.3)}" x2="${x4 - 4}" y2="${sy(-0.25)}" stroke="#2d685f" stroke-width="4"/>`;
    out += `<line x1="${x4 + 4}" y1="${sy(3.3)}" x2="${x4 + 4}" y2="${sy(-0.25)}" stroke="#b42318" stroke-width="4"/>`;
    out += `<rect x="${x4 - 122}" y="${sy(3.85)}" width="244" height="28" rx="6" fill="${PAPER}" stroke="#b42318" stroke-width="1.5"/>`;
    out += `<text x="${x4}" y="${sy(3.57)}" text-anchor="middle" font-size="12" font-weight="750" fill="#b42318">A:right + B:left (2 separate records!)</text>`;
  }

  out += `<rect x="698" y="96" width="222" height="420" rx="12" fill="#f5f7f2" stroke="${LINE}"/>` +
    `<text x="716" y="130" font-size="13.5" font-weight="700" fill="${INK}">${en ? "Edge Stats" : "边记录统计"}</text>` +
    `<text x="716" y="168" font-size="13" font-weight="700" fill="#2d685f">${en ? "Total edges" : "边记录总数"}: ${st.edgeCount}</text>` +
    `<text x="716" y="196" font-size="12.5" fill="#364d47">H / V: ${st.hCount} / ${st.vCount}</text>` +
    `<text x="716" y="224" font-size="12.5" fill="#364d47">${en ? "Total len" : "总边长"}: ${st.totalLen}</text>` +
    `<line x1="716" y1="244" x2="900" y2="244" stroke="${LINE}"/>` +
    `<text x="716" y="268" font-size="11.5" font-family="ui-monospace,monospace" fill="${MUTED}">(owner, layer, dir,</text>` +
    `<text x="716" y="286" font-size="11.5" font-family="ui-monospace,monospace" fill="${MUTED}"> pos, lo, hi)</text>`;

  if (v === "handoff" || v === "intro") {
    const layers = Object.entries(st.byLayer);
    layers.forEach(([k, info], idx) => {
      const yy = 326 + idx * 42;
      out += `<rect x="716" y="${yy}" width="186" height="32" rx="6" fill="${PAPER}" stroke="${LCOL[k] || LINE}"/>`;
      out += `<text x="728" y="${yy + 20}" font-size="12" font-weight="750" fill="${LCOL[k] || INK}">${k}: ${info.shapes} shp · ${info.edges} edg</text>`;
    });
  } else if (v === "fields") {
    out += `<text x="716" y="328" font-size="11" font-family="ui-monospace,monospace" fill="${DCOL.bottom}">A, M1, bot, 2, [2,10]</text>` +
           `<text x="716" y="352" font-size="11" font-family="ui-monospace,monospace" fill="${DCOL.top}">A, M1, top, 6, [2,10]</text>` +
           `<text x="716" y="376" font-size="11" font-family="ui-monospace,monospace" fill="${DCOL.left}">A, M1, lft, 2, [2, 6]</text>` +
           `<text x="716" y="400" font-size="11" font-family="ui-monospace,monospace" fill="${DCOL.right}">A, M1, rgt,10, [2, 6]</text>`;
  } else if (v === "shared") {
    out += `<text x="716" y="330" font-size="12" font-weight="750" fill="#b42318">x = 4 (shared line)</text>` +
           `<text x="716" y="356" font-size="11.5" font-family="ui-monospace,monospace" fill="#2d685f">A, M1, right, 4, [0,3]</text>` +
           `<text x="716" y="380" font-size="11.5" font-family="ui-monospace,monospace" fill="#b42318">B, M1, left,  4, [0,3]</text>` +
           `<text x="716" y="416" font-size="11.5" fill="#364d47">${en ? "2 owners → 8 total" : "双归属 → 合计 8 条"}</text>`;
  }
  return out;
}
