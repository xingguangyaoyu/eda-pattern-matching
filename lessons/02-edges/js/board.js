// Shared SVG board for layered rectangles and their edge records. The film renderer, the live lab, the Try-it panel,
// the lesson figures, the slides and the Python result view all call Board(). It only DRAWS a view; every record,
// endpoint, length and count it prints comes from domain.js (extract / partialAt / statsFrom).
// World coordinates are integer DBU with +Y upwards; the flip to screen Y happens only in toScreen() below.
import {extract, sceneLayout, edgesOf, fmtRec} from './domain.js';

// House palette (dark technical films): ivory text, gold focus, teal main accent, rose for error.
export const THEME = {bg: '#081a22', plot: '#0c2129', grid: '#12303a', gridMajor: '#1d3a44', axis: '#3d5d64', tick: '#6f8a8c', ink: '#eeeadd', muted: '#8fa3a3',
  gold: '#ddbd78', teal: '#76cbb5', rose: '#d99a9a', sage: '#9fc79a', blue: '#86a9e0'};
export const LAYER_COLOR = {M1: '#7fa7d9', M2: '#c9a0dc', VIA: '#9fc79a', M3: '#d7c08a'};
const EXTRA = ['#d7c08a', '#e3a98b', '#8fd0d6', '#b9c98a'];
export const layerColor = (L, i = 0) => LAYER_COLOR[L] ?? EXTRA[Math.abs([...String(L)].reduce((a, c) => a + c.charCodeAt(0), i)) % EXTRA.length];
export const ROLE_COLOR = {student: '#e0b0ff', ref: THEME.gold};

export const escapeText = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const E = escapeText;
const n1 = v => Math.round(v * 10) / 10;
const isWide = ch => /[⺀-鿿豈-﫿＀-￯]/.test(ch);
export const textWidth = (str, fs, mono = true) => { let w = 0; for (const ch of String(str)) w += isWide(ch) ? fs : fs * (mono ? 0.6 : 0.55); return w; };

const L = {
  zh: {partial: (k, n) => `部分提取：第 ${k} / ${n} 步`, invalid: '输入无效：先修正', yup: 'y ↑（世界坐标）', pending: '未处理', hidden: n => `已隐藏 ${n} 个层（数据仍在）`},
  en: {partial: (k, n) => `partial extraction: step ${k} of ${n}`, invalid: 'invalid input: fix it first', yup: 'y ↑ (world)', pending: 'not yet processed', hidden: n => `${n} layer(s) hidden (data kept)`},
};

/** Plot geometry for a view: the SAME formula draws and inverts clicks. */
export function frame(view, {width = 840, height = 600, compact = false} = {}) {
  const c = view.scene.chip ?? bboxOf(view.scene.shapes ?? []);
  const padL = compact ? 30 : 64, padR = compact ? 14 : 34, padT = (view.header || view.invalid || (view.partial && view.partial.k < view.partial.n) || (view.hidden ?? []).length) ? (compact ? 32 : 70) : (compact ? 14 : 36), padB = compact ? 26 : 56;
  const wx = Math.max(1, c.x1 - c.x0), wy = Math.max(1, c.y1 - c.y0);
  const s = Math.min((width - padL - padR) / wx, (height - padT - padB) / wy);
  const ox = padL + (width - padL - padR - s * wx) / 2, oy = padT + (height - padT - padB - s * wy) / 2;
  const toScreen = (x, y) => ({x: ox + (x - c.x0) * s, y: oy + (c.y1 - y) * s});
  const toWorld = (px, py) => ({x: c.x0 + (px - ox) / s, y: c.y1 - (py - oy) / s});
  return {c, s, ox, oy, wx, wy, toScreen, toWorld};
}
function bboxOf(shapes) {
  if (!shapes.length) return {x0: 0, y0: 0, x1: 10, y1: 8};
  return {x0: Math.min(...shapes.map(s => s.x0)) - 1, y0: Math.min(...shapes.map(s => s.y0)) - 1, x1: Math.max(...shapes.map(s => s.x1)) + 1, y1: Math.max(...shapes.map(s => s.y1)) + 1};
}

/**
 * Board(view, opts) -> SVG string.
 * view: {scene: layout {chip, layers, shapes, polygon?}, edges: records drawn as extracted (default: all records of the
 *        valid layout), pending: show shapes whose records are not yet emitted as dashed outlines, current: edge id
 *        (gold), selShape, selEdge, hidden: [layer], fill (default true), showEdges (default true), labels (default
 *        true), dims: shape id whose width / height are annotated, arrows: draw the canonical direction, tags: [edge
 *        ids] whose side is written next to them, ghost: [shapes] (dashed outline, e.g. before a move), overlay:
 *        {edges, color, label} (reference or comparison records, dashed), student: colour records as a learner's,
 *        header, partial: {k, n}, invalid, coords (default true), uniqueView: draw unique segments in gold dots,
 *        union: {layer} union outline (comparison only)}
 */
export function Board(view, {width = 840, height = 600, lang = 'zh', compact = false, id = 'board', pickable = false, font = null} = {}) {
  const t = L[lang] ?? L.zh;
  const sc = view.scene;
  const F = frame(view, {width, height, compact});
  const {c, s, toScreen: P} = F;
  const fs = font ?? (compact ? 12 : 20);
  const hidden = new Set(view.hidden ?? []);
  const parts = [`<rect x="0" y="0" width="${width}" height="${height}" fill="${THEME.bg}"/>`];
  const x0s = P(c.x0, c.y1), x1s = P(c.x1, c.y0);
  parts.push(`<rect x="${n1(x0s.x)}" y="${n1(x0s.y)}" width="${n1(x1s.x - x0s.x)}" height="${n1(x1s.y - x0s.y)}" fill="${THEME.plot}" stroke="${THEME.gridMajor}" stroke-width="1"/>`);
  // grid: every unit when the unit is at least 9 px, else every 2 / 5
  const step = s >= 9 ? 1 : s >= 4.5 ? 2 : 5;
  const major = step === 1 ? (F.wx > 16 ? 4 : 2) : step * 2;
  for (let x = Math.ceil(c.x0 / step) * step; x <= c.x1; x += step) { const a = P(x, c.y0), b = P(x, c.y1); parts.push(`<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}" stroke="${x % major === 0 ? THEME.gridMajor : THEME.grid}" stroke-width="${x === 0 ? 1.6 : 1}"/>`); }
  for (let y = Math.ceil(c.y0 / step) * step; y <= c.y1; y += step) { const a = P(c.x0, y), b = P(c.x1, y); parts.push(`<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}" stroke="${y % major === 0 ? THEME.gridMajor : THEME.grid}" stroke-width="${y === 0 ? 1.6 : 1}"/>`); }
  const headed = !!(view.header || view.invalid || (view.partial && view.partial.k < view.partial.n) || (hidden.size && !compact));
  if (view.coords !== false) {
    const af = compact ? 10 : Math.max(17, Math.round(fs * 0.72));
    for (let x = Math.ceil(c.x0 / major) * major; x <= c.x1; x += major) { const p = P(x, c.y0); parts.push(`<text x="${n1(p.x)}" y="${n1(p.y + af + (compact ? 4 : 8))}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.tick}" text-anchor="middle">${x}</text>`); }
    for (let y = Math.ceil(c.y0 / major) * major; y <= c.y1; y += major) { const p = P(c.x0, y); parts.push(`<text x="${n1(p.x - (compact ? 5 : 10))}" y="${n1(p.y + af * 0.36)}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.tick}" text-anchor="end">${y}</text>`); }
    if (!compact) { const p = P(c.x1, c.y0), q = P(c.x0, c.y1); parts.push(`<text x="${n1(p.x)}" y="${n1(p.y + af * 2 + 14)}" font-family="JetBrains Mono" font-size="${af}" fill="${THEME.axis}" text-anchor="end">x →</text><text x="${n1(headed ? P(c.x1, c.y1).x : q.x - 10)}" y="${n1(q.y - 10)}" font-family="Noto Sans SC, JetBrains Mono" font-size="${af}" fill="${THEME.axis}" text-anchor="${headed ? 'end' : 'start'}">${E(t.yup)}</text>`); }
  }
  const shapes = sc.shapes ?? [];
  const layerIdx = new Map((sc.layers ?? []).map((l, i) => [l, i]));
  // polygon (scope counterexample only)
  if (sc.polygon) {
    const pts = sc.polygon.vertices.map(([x, y]) => P(x, y));
    parts.push(`<polygon points="${pts.map(p => `${n1(p.x)},${n1(p.y)}`).join(' ')}" fill="${layerColor(sc.polygon.layer)}" fill-opacity=".18" stroke="${layerColor(sc.polygon.layer)}" stroke-width="${compact ? 2 : 4}"/>`);
    if (view.vertexNumbers !== false) pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; const mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2; parts.push(`<circle cx="${n1(mx)}" cy="${n1(my)}" r="${compact ? 8 : 15}" fill="${THEME.bg}" stroke="${THEME.gold}" stroke-width="1.5"/><text x="${n1(mx)}" y="${n1(my + (compact ? 4 : 7))}" font-family="JetBrains Mono" font-size="${compact ? 10 : 19}" fill="${THEME.gold}" text-anchor="middle">${i + 1}</text>`); });
    if (view.bbox) { const b = {x0: Math.min(...sc.polygon.vertices.map(v => v[0])), y0: Math.min(...sc.polygon.vertices.map(v => v[1])), x1: Math.max(...sc.polygon.vertices.map(v => v[0])), y1: Math.max(...sc.polygon.vertices.map(v => v[1]))}; const a = P(b.x0, b.y1), d = P(b.x1, b.y0); parts.push(`<rect x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(d.x - a.x)}" height="${n1(d.y - a.y)}" fill="none" stroke="${THEME.rose}" stroke-width="2" stroke-dasharray="8 6"/>`); }
  }
  // ghosts (e.g. the position before a move)
  for (const g of view.ghost ?? []) { const a = P(g.x0, g.y1), d = P(g.x1, g.y0); parts.push(`<rect x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(d.x - a.x)}" height="${n1(d.y - a.y)}" fill="none" stroke="${THEME.muted}" stroke-width="1.5" stroke-dasharray="5 5"/>`); }
  // shape fills
  const emittedOwners = new Set((view.edges ?? []).map(e => e.shape));
  for (const sh of shapes) {
    const off = hidden.has(sh.layer);
    const a = P(sh.x0, sh.y1), d = P(sh.x1, sh.y0);
    const col = layerColor(sh.layer, layerIdx.get(sh.layer) ?? 0);
    const sel = view.selShape === sh.id;
    const pend = view.pending && !emittedOwners.has(sh.id);
    const pk = pickable ? ` class="shape${sel ? ' sel' : ''}" data-shape="${E(sh.id)}" tabindex="0" role="button" aria-label="${E(`${sh.id} ${sh.layer} [${sh.x0}, ${sh.y0}, ${sh.x1}, ${sh.y1}]`)}"` : '';
    if (off) { parts.push(`<rect${pk} x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(d.x - a.x)}" height="${n1(d.y - a.y)}" fill="none" stroke="${THEME.axis}" stroke-width="1" stroke-dasharray="2 5" opacity=".7"/>`); continue; }
    parts.push(`<rect${pk} x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(d.x - a.x)}" height="${n1(d.y - a.y)}" fill="${col}" fill-opacity="${view.fill === false ? 0 : pend ? 0.07 : sel ? 0.34 : 0.2}" stroke="${col}" stroke-opacity="${pend ? 0.55 : 0.5}" stroke-width="1" ${pend ? 'stroke-dasharray="6 5"' : ''}/>`);
  }
  // edge records: coincident records (same endpoints) are offset so each owner stays visible
  const recs = (view.edges ?? []).filter(e => !hidden.has(e.layer));
  const showEdges = view.showEdges !== false;
  const geo = new Map();
  const ew = compact ? 2.6 : 5;
  const offStep = compact ? 3.2 : 6;
  const tagged = new Set(view.tags ?? []);
  const labels = [];
  const drawRec = (e, {color, dash = '', width: w = ew, opacity = 1, cls = ''} = {}) => {
    const k = `${e.x0},${e.y0},${e.x1},${e.y1}`;
    const n = geo.get(k) ?? 0; geo.set(k, n + 1);
    const o = n === 0 ? 0 : (n % 2 ? 1 : -1) * Math.ceil(n / 2) * offStep;
    const p = P(e.x0, e.y0), q = P(e.x1, e.y1);
    const ox = e.orient === 'V' || e.x0 === e.x1 ? o : 0, oy = e.orient === 'H' || e.y0 === e.y1 ? o : 0;
    const pe = pickable && cls ? ` class="${cls}" data-edge="${E(e.id)}"` : '';
    parts.push(`<line${pe} x1="${n1(p.x + ox)}" y1="${n1(p.y + oy)}" x2="${n1(q.x + ox)}" y2="${n1(q.y + oy)}" stroke="${color}" stroke-width="${n1(w)}" stroke-linecap="butt" ${dash ? `stroke-dasharray="${dash}"` : ''} opacity="${opacity}"><title>${E(`${e.id} · ${e.orient} · ${fmtRec(e)} · ${e.length}`)}</title></line>`);
    if (view.arrows && !compact && e.length > 0) {
      const mx = (p.x + q.x) / 2 + ox, my = (p.y + q.y) / 2 + oy, ang = Math.atan2(q.y - p.y, q.x - p.x), a = 9;
      parts.push(`<path d="M${n1(mx + a * Math.cos(ang))} ${n1(my + a * Math.sin(ang))} L${n1(mx + a * Math.cos(ang + 2.5))} ${n1(my + a * Math.sin(ang + 2.5))} L${n1(mx + a * Math.cos(ang - 2.5))} ${n1(my + a * Math.sin(ang - 2.5))} Z" fill="${color}"/>`);
    }
    return {p, q, ox, oy};
  };
  if (showEdges) {
    for (const e of recs) {
      const sel = view.selEdge === e.id || view.current === e.id;
      const inSel = view.selShape && e.shape === view.selShape;
      const col = view.student ? ROLE_COLOR.student : layerColor(e.layer, layerIdx.get(e.layer) ?? 0);
      const g = drawRec(e, {color: sel ? THEME.gold : col, width: sel ? ew * 1.9 : inSel ? ew * 1.4 : ew, cls: 'edge-hit'});
      if (sel || tagged.has(e.id)) labels.push({e, g, sel});
    }
    for (const e of view.overlay?.edges ?? []) drawRec(e, {color: view.overlay.color ?? ROLE_COLOR.ref, dash: compact ? '4 3' : '10 7', width: ew * 0.7, opacity: 0.95});
  }
  if (view.uniqueView) for (const u of view.uniqueView) { const p = P(u.x0, u.y0), q = P(u.x1, u.y1); parts.push(`<line x1="${n1(p.x)}" y1="${n1(p.y)}" x2="${n1(q.x)}" y2="${n1(q.y)}" stroke="${THEME.gold}" stroke-width="2" stroke-dasharray="2 6"/>`); }
  if (view.union) {
    // outline of the same-layer union (comparison only): unit boundary segments of covered unit squares
    const cells = new Set();
    for (const sh of shapes) if (sh.layer === view.union.layer) for (let x = sh.x0; x < sh.x1; x++) for (let y = sh.y0; y < sh.y1; y++) cells.add(`${x},${y}`);
    for (const k of cells) {
      const [x, y] = k.split(',').map(Number);
      const segs = [[[x, y], [x + 1, y], [0, -1]], [[x, y + 1], [x + 1, y + 1], [0, 1]], [[x, y], [x, y + 1], [-1, 0]], [[x + 1, y], [x + 1, y + 1], [1, 0]]];
      for (const [a, b, d] of segs) if (!cells.has(`${x + d[0]},${y + d[1]}`)) { const p = P(...a), q = P(...b); parts.push(`<line x1="${n1(p.x)}" y1="${n1(p.y)}" x2="${n1(q.x)}" y2="${n1(q.y)}" stroke="${THEME.teal}" stroke-width="${compact ? 2 : 3}" stroke-dasharray="3 4"/>`); }
    }
  }
  // dimensions of one shape (width along the bottom, height along the left)
  const dimShape = shapes.find(x => x.id === view.dims);
  if (dimShape && !hidden.has(dimShape.layer)) {
    const a = P(dimShape.x0, dimShape.y0), b = P(dimShape.x1, dimShape.y0), d = P(dimShape.x0, dimShape.y1);
    const df = compact ? 11 : Math.round(fs * 0.85), g = compact ? 10 : 22;
    parts.push(`<line x1="${n1(a.x)}" y1="${n1(a.y + g)}" x2="${n1(b.x)}" y2="${n1(b.y + g)}" stroke="${THEME.ink}" stroke-width="1" marker-start="" /><text x="${n1((a.x + b.x) / 2)}" y="${n1(a.y + g + df + 2)}" font-family="JetBrains Mono" font-size="${df}" fill="${THEME.ink}" text-anchor="middle" stroke="${THEME.bg}" stroke-width="4" paint-order="stroke">w = ${dimShape.x1 - dimShape.x0}</text>`);
    parts.push(`<line x1="${n1(a.x - g)}" y1="${n1(a.y)}" x2="${n1(d.x - g)}" y2="${n1(d.y)}" stroke="${THEME.ink}" stroke-width="1"/><text x="${n1(a.x - g - 6)}" y="${n1((a.y + d.y) / 2 + df * 0.36)}" font-family="JetBrains Mono" font-size="${df}" fill="${THEME.ink}" text-anchor="end" stroke="${THEME.bg}" stroke-width="4" paint-order="stroke">h = ${dimShape.y1 - dimShape.y0}</text>`);
  }
  // shape labels
  const shapeLabels = [];
  if (view.labels !== false) for (const sh of shapes) {
    if (hidden.has(sh.layer)) continue;
    if (!compact && view.inside && labels.some(l => l.e.shape === sh.id)) continue; // the record labels name the owner
    const a = P(sh.x0, sh.y1), d = P(sh.x1, sh.y0);
    const wpx = d.x - a.x, hpx = d.y - a.y;
    const lf = compact ? 11 : Math.round(fs * 0.95);
    const txt = compact || wpx < textWidth(`${sh.id} · ${sh.layer}`, lf) + 8 ? sh.id : `${sh.id} · ${sh.layer}`;
    const tw = textWidth(txt, lf, false);
    // large shapes: label in the top-left corner (keeps the middle free for shapes inside them); small: centred / outside
    let lx = (a.x + d.x) / 2, ly = (a.y + d.y) / 2 + lf * 0.36;
    if (wpx >= tw * 2.2 + 16 && hpx >= lf * 3) { lx = a.x + 8 + tw / 2; ly = a.y + lf + 6; }
    else if (wpx < tw + 4 || hpx < lf + 2) { lx = d.x + 4 + tw / 2; ly = a.y + lf * 0.9; }
    let guard = 0;
    while (shapeLabels.some(b => Math.abs(lx - b.x) < (tw + b.w) / 2 && Math.abs(ly - b.y) < lf * 1.1) && guard++ < 6) ly += lf * 1.2;
    shapeLabels.push({x: lx, y: ly, w: tw});
    parts.push(`<text x="${n1(lx)}" y="${n1(ly)}" font-family="Newsreader, Noto Serif SC" font-size="${lf}" font-weight="600" fill="${THEME.ink}" text-anchor="middle" stroke="${THEME.bg}" stroke-width="${compact ? 3 : 5}" stroke-opacity=".8" paint-order="stroke">${E(txt)}</text>`);
  }
  // labels of the selected / current / tagged records, pushed apart if they collide
  const placed = [];
  const tf = compact ? 10.5 : Math.round(fs * 0.8);
  for (const {e, g, sel} of labels) {
    const own = shapes.find(x => x.id === e.shape);
    const span = own ? Math.abs(P(own.x1, own.y0).x - P(own.x0, own.y0).x) - 24 : Infinity;
    let txt = compact ? `${e.id} ${e.orient}` : `${e.id} · ${e.orient} · ${fmtRec(e)} · ${e.length}`;
    if (!compact && view.inside && textWidth(txt, tf) > span) txt = `${e.id} · ${e.orient} · ${e.length}`;
    const w = textWidth(txt, tf);
    const mx = (g.p.x + g.q.x) / 2 + g.ox, my = (g.p.y + g.q.y) / 2 + g.oy;
    let lx, ly;
    // full size: outside the owner; compact (or view.inside): inside the owner, so a shared side shows both owners
    const out = !(compact || view.inside);
    if (e.orient === 'H') { lx = mx - w / 2; ly = (e.side === 'top') === out ? my - (compact ? 6 : 12) : my + tf + (compact ? 5 : 10); }
    else { lx = (e.side === 'left') === out ? mx - w - (compact ? 6 : 12) : mx + (compact ? 6 : 12); ly = my + tf * 0.36 + (out || compact ? 0 : e.side === 'left' ? -tf * 0.75 : tf * 0.75); }
    lx = Math.max(4, Math.min(width - w - 4, lx)); ly = Math.max(tf + 2, Math.min(height - 4, ly));
    let guard = 0;
    while (placed.some(b => lx < b.x + b.w && b.x < lx + w && Math.abs(ly - b.y) < tf * 1.3) && guard++ < 12) ly += (ly < my ? -1 : 1) * tf * 1.35;
    placed.push({x: lx, y: ly, w});
    parts.push(`<text x="${n1(lx)}" y="${n1(ly)}" font-family="JetBrains Mono" font-size="${tf}" fill="${sel ? THEME.gold : THEME.ink}" stroke="${THEME.bg}" stroke-width="${compact ? 3 : 5}" paint-order="stroke">${E(txt)}</text>`);
  }
  // header
  const head = [];
  if (view.header) head.push(view.header);
  if (view.invalid) head.push(t.invalid);
  else if (view.partial && view.partial.k < view.partial.n) head.push(t.partial(view.partial.k, view.partial.n));
  if (hidden.size && !compact) head.push(t.hidden(hidden.size));
  if (head.length) parts.push(`<text x="${compact ? 8 : 22}" y="${compact ? 20 : 44}" font-family="Noto Sans SC" font-size="${compact ? 12.5 : 23}" fill="${view.invalid ? THEME.rose : view.partial && view.partial.k < view.partial.n ? THEME.gold : THEME.muted}">${E(head.join(' · '))}</text>`);
  return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(sc.title?.[lang] ?? sc.id ?? 'layout')}">${parts.join('')}</svg>`;
}

/** World point under a screen point (the lab inverts drags with the SAME frame used to draw). */
export function worldAt(view, opts, px, py) { return frame(view, opts).toWorld(px, py); }

/** A board for a scene with all its records (lesson figures, slides). */
export function sceneBoard(scene, opts = {}, extra = {}) {
  const r = extract(sceneLayout(scene), {trace: false});
  return Board({scene, edges: r.ok ? r.edges : [], ...extra}, opts);
}

/** Strings used next to boards (legend). */
export function legendHtml(lang = 'zh', layers = ['M1', 'M2', 'VIA']) {
  const zh = lang === 'zh';
  const sw = (c, s, dash = false) => `<span class="lg"><i style="--c:${c}${dash ? ';border-top-style:dashed' : ''}"></i>${E(s)}</span>`;
  return `<div class="legend">${layers.map(l => sw(layerColor(l), `${l}${zh ? ' 的边记录' : ' records'}`)).join('')}${sw(THEME.gold, zh ? '选中 / 当前记录' : 'selected / current record')}${sw(THEME.muted, zh ? '尚未处理的形状（虚线）' : 'shape not yet processed (dashed)', true)}<span class="lg">${zh ? 'y 向上（世界坐标）' : 'y up (world coordinates)'}</span></div>`;
}

export {edgesOf};
