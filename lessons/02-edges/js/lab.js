// Live edge-extraction lab. Draws with the shared Board() and recomputes with domain.js after every edit.
// State = one layout (chip view, declared layers, rectangles) + an extraction step (null = complete) + a layer filter.
// Every record, count and metric shown is computed from that state; nothing is typed in.
import {Board, worldAt, escapeText as E, legendHtml, layerColor} from './board.js';
import {extract, partialAt, stepAfterShape, filterView, uniqueSegments, unionPerimeter, legacyBrowserStats, validateShapes, clone, fmtRec, fmtRect, width, height, area, perimeter} from './domain.js';
import {PSEUDO} from './pseudo.js';

const W = 900, H = 620;
export const LAB_SCENES = ['play', 'A', 'shared', 'twins', 'stack', 'neg', 'unit', 'empty', 'transfer'];
const MAX_ROWS = 80;

const LT = {
  zh: {scene: '场景', show: '显示的层', fill: '填充', edges: '边记录', shape: '选中的形状', none: '无', layer: '层', apply: '应用坐标', add: '添加矩形', remove: '删除选中', move: '移动', grow: '改尺寸',
    stepEdge: '单步：一条边', stepShape: '单步：一个形状', all: '全部提取', restart: '从头', undo: '撤销', redo: '重做', reset: '重置场景', snap: '存快照', export: '导出 JSON',
    out: {shapes: '形状', layers: '观察到的层', records: '边记录', hv: 'H · V', area: '面积和', per: '周长和', visible: '可见（筛选后）', full: '全部（未筛选）'},
    partial: (k, n, c) => `部分提取：第 ${k} / ${n} 步，已记录 ${c} 条。总数要等提取完才算。`, invalid: '输入无效：',
    err: {'shapes-not-list': '形状不是列表', 'not-a-shape': '第 {i} 项不是矩形', id: '第 {i} 项缺少 ID', 'dup-id': '{s} 的 ID 重复', layer: '{s} 缺少层名', missing: '{s} 缺少 {f}', 'not-finite': '{s} 的 {f} 不是有限数', 'not-integer': '{s} 的 {f} 不是整数 DBU', 'zero-width': '{s} 宽度为 0', 'zero-height': '{s} 高度为 0', 'reversed-x': '{s} 的 x0 > x1', 'reversed-y': '{s} 的 y0 > y1'},
    layerHead: ['层', '形状', '边记录', 'H', 'V', '面积和'], recHead: ['ID', '层', '边', 'H/V', '端点', '长'], traceHead: ['#', '行', '操作', '内容'],
    ops: {validate: '检查输入', init: '建空容器', shape: '读矩形', edge: '记一条边', group: '分组计数', done: '完成'},
    cmpTitle: '对照视图（不是本课的输出，不判分）', cmpHead: ['看法', '数值', '说明'],
    cmpRows: {primary: ['本课：边记录', '每个形状 4 条，按主人和层分开'], unique: ['几何去重（同层）', '相同端点只算一次：丢了主人'], formula: ['源浏览器 4 × n', '只是公式，不建记录'], union: l => [`${l} 的并集外周长`, '另一个问题：合并后的轮廓'], persum: l => [`${l} 的周长和`, '每个形状各算一遍']},
    why: {start: '改一个形状，这里会说明记录和计数为什么变了。', move: (s, dx, dy) => `${s} 平移了 (${dx}, ${dy})。`, resize: (s, a, b) => `${s} 从 ${a} 改成 ${b}。`, layer: (s, a, b) => `${s} 的层从 ${a} 改成 ${b}。`, add: s => `添加了 ${s}。`, remove: s => `删除了 ${s}。`,
      ends: s => `${s} 的 4 条记录端点都变了；`, lens: (a, b) => `边长 ${a} → ${b}，`, lensSame: '边长、宽高、面积都没变（平移只改端点）。', area: (a, b) => `面积 ${a} → ${b}，周长 ${b === a ? '' : ''}`, per: (a, b) => `周长 ${a} → ${b}。`,
      count: (a, b) => `记录总数 ${a} → ${b}。`, countSame: n => `记录总数仍是 ${n}（每个矩形 4 条）。`, layerMove: (s, a, b) => `${s} 的 4 条记录从 ${a} 分组移到 ${b} 分组；坐标没变。`, filter: (L, on) => `${on ? '显示' : '隐藏'} ${L}：只改变可见计数，数据没删。`},
    snapTitle: '快照对比（之前 → 现在）', snapNone: '还没有快照。按“存快照”记住当前状态，再改形状。', snapDiff: '变了的形状', fromFilm: (cue, t, partial) => `来自影片 ${cue}（${t}）的画面${partial ? '，提取到一半，保持部分状态' : ''}。`, back: '回到影片', challenge: t => `挑战：${t}。`, locked: '这个挑战不允许改这一项。',
    keys: '提示：点矩形选中它，点一条边选中那条记录；拖动或用方向键移动选中的矩形，Shift + 方向键改宽高。', undone: '已撤销。', resetDone: '已重置。', snapSaved: '已保存快照。', rejected: '没有应用：', moreRows: n => `（还有 ${n} 条未列出）`, selRec: '选中的记录', bad: '无效'},
  en: {scene: 'Scene', show: 'Layers shown', fill: 'fill', edges: 'edge records', shape: 'Selected shape', none: 'none', layer: 'layer', apply: 'Apply bounds', add: 'Add rectangle', remove: 'Remove selected', move: 'Move', grow: 'Resize',
    stepEdge: 'Step: one edge', stepShape: 'Step: one shape', all: 'Extract all', restart: 'Restart', undo: 'Undo', redo: 'Redo', reset: 'Reset scene', snap: 'Snapshot', export: 'Export JSON',
    out: {shapes: 'shapes', layers: 'observed layers', records: 'edge records', hv: 'H · V', area: 'area sum', per: 'perimeter sum', visible: 'visible (filtered)', full: 'full layout'},
    partial: (k, n, c) => `Partial extraction: step ${k} of ${n}, ${c} record${c === 1 ? '' : 's'} so far. Totals wait until it is complete.`, invalid: 'Invalid input: ',
    err: {'shapes-not-list': 'shapes is not a list', 'not-a-shape': 'item {i} is not a rectangle', id: 'item {i} has no id', 'dup-id': 'id {s} is used twice', layer: '{s} has no layer', missing: '{s} has no {f}', 'not-finite': '{f} of {s} is not a finite number', 'not-integer': '{f} of {s} is not an integer DBU', 'zero-width': '{s} has zero width', 'zero-height': '{s} has zero height', 'reversed-x': '{s} has x0 > x1', 'reversed-y': '{s} has y0 > y1'},
    layerHead: ['layer', 'shapes', 'records', 'H', 'V', 'area sum'], recHead: ['id', 'layer', 'side', 'H/V', 'endpoints', 'len'], traceHead: ['#', 'line', 'operation', 'detail'],
    ops: {validate: 'validate', init: 'empty containers', shape: 'read rectangle', edge: 'emit one edge', group: 'group and count', done: 'done'},
    cmpTitle: 'Comparison views (not this lesson\'s output, never graded)', cmpHead: ['view', 'value', 'meaning'],
    cmpRows: {primary: ['this lesson: edge records', '4 per shape, owners and layers kept apart'], unique: ['geometric dedup (same layer)', 'equal endpoints counted once: owners lost'], formula: ['source browser 4 × n', 'a formula; no records built'], union: l => [`${l} union outer perimeter`, 'another question: the merged outline'], persum: l => [`${l} perimeter sum`, 'each shape counted on its own']},
    why: {start: 'Change a shape and this note explains why the records and counts changed.', move: (s, dx, dy) => `${s} was translated by (${dx}, ${dy}).`, resize: (s, a, b) => `${s} changed from ${a} to ${b}.`, layer: (s, a, b) => `${s} moved from layer ${a} to ${b}.`, add: s => `Added ${s}.`, remove: s => `Removed ${s}.`,
      ends: s => `All 4 records of ${s} have new endpoints; `, lens: (a, b) => `lengths ${a} → ${b}, `, lensSame: 'lengths, width, height and area are unchanged (a translation only moves endpoints).', area: (a, b) => `area ${a} → ${b}, `, per: (a, b) => `perimeter ${a} → ${b}.`,
      count: (a, b) => `Total records ${a} → ${b}.`, countSame: n => `Total records still ${n} (4 per rectangle).`, layerMove: (s, a, b) => `The 4 records of ${s} moved from the ${a} group to the ${b} group; no coordinate changed.`, filter: (L, on) => `${on ? 'Showing' : 'Hiding'} ${L}: only the visible counts change; no data was deleted.`},
    snapTitle: 'Snapshot comparison (before → now)', snapNone: 'No snapshot yet. Press Snapshot to remember this state, then change a shape.', snapDiff: 'shapes that changed', fromFilm: (cue, t, partial) => `Frame from film cue ${cue} (${t})${partial ? ', half-extracted: kept as a partial state' : ''}.`, back: 'Back to the film', challenge: t => `Challenge: ${t}.`, locked: 'This challenge does not allow changing that.',
    keys: 'Tip: click a rectangle to select it, click an edge to select that record; drag or use the arrow keys to move the selected rectangle, Shift + arrows to resize it.', undone: 'Undone.', resetDone: 'Reset.', snapSaved: 'Snapshot saved.', rejected: 'Not applied: ', moreRows: n => `(${n} more not listed)`, selRec: 'Selected record', bad: 'invalid'},
};

export function errText(T, e) {
  return (T.err[e.code] ?? e.code).replace('{i}', e.index ?? '?').replace('{s}', e.shape ?? `#${e.index}`).replace('{f}', e.field ?? '');
}

export function createLab(root, {fixtures, text, lang = 'zh', onChange = () => {}}) {
  const T = LT[lang];
  const fromScene = id => { const s = fixtures[id]; return {scene: id, chip: clone(s.chip), layers: clone(s.layers), shapes: clone(s.shapes), step: null, hidden: []}; };
  let st = fromScene('play');
  let ui = {selShape: 'A', selEdge: null, fill: true, showEdges: true, message: '', banner: '', snapshot: null, challenge: null, returnTo: null, why: null};
  const undo = [], redo = [];
  let spec = null;

  root.innerHTML = `
  <div class="lab-controls">
    <label>${E(T.scene)} <select data-k="scene">${LAB_SCENES.map(id => `<option value="${id}">${E(fixtures[id].title[lang])}</option>`).join('')}</select></label>
    <fieldset class="mode" data-k="filter"><legend>${E(T.show)}</legend></fieldset>
    <label><input type="checkbox" data-k="fill"> ${E(T.fill)}</label><label><input type="checkbox" data-k="showEdges"> ${E(T.edges)}</label>
  </div>
  <div class="lab-banner" data-k="banner" hidden></div>
  <div class="lab-main">
    <div class="lab-board"><div data-k="board" class="zboard"></div><div data-k="legend"></div><p class="small muted">${E(T.keys)}</p>
      <div class="lab-row"><button type="button" data-a="stepEdge">${E(T.stepEdge)}</button><button type="button" data-a="stepShape">${E(T.stepShape)}</button><button type="button" data-a="all">${E(T.all)}</button><button type="button" data-a="restart">${E(T.restart)}</button><span data-k="steplog" class="scanlog"></span></div>
      <pre class="code lab-code" data-k="code"></pre>
      <div class="table-wrap"><table class="contrib trace" data-k="trace"></table></div>
    </div>
    <div class="lab-side">
      <div class="lab-total" data-k="total"></div>
      <div class="shape-edit" data-k="edit"></div>
      <div class="lab-row"><button type="button" data-a="add">${E(T.add)}</button><button type="button" data-a="remove">${E(T.remove)}</button></div>
      <div class="lab-row"><button type="button" data-a="undo">${E(T.undo)}</button><button type="button" data-a="redo">${E(T.redo)}</button><button type="button" data-a="reset">${E(T.reset)}</button>
        <button type="button" data-a="snap">${E(T.snap)}</button><button type="button" data-a="export">${E(T.export)}</button></div>
      <p class="lab-status" data-k="status" aria-live="polite"></p>
      <div class="lab-why" data-k="why" aria-live="polite"></div>
      <div class="table-wrap"><table class="contrib" data-k="layers"></table></div>
      <p class="small" data-k="recinfo"></p>
      <div class="table-wrap rec-wrap"><table class="contrib recs" data-k="recs"></table></div>
      <h4>${E(T.cmpTitle)}</h4>
      <div class="table-wrap"><table class="contrib" data-k="cmp"></table></div>
      <div class="lab-snap" data-k="snapout"></div>
    </div>
  </div>`;
  const $ = k => root.querySelector(`[data-k="${k}"]`);
  const boardEl = $('board');
  const layout = s => ({units: 'DBU', chip: s.chip, layers: s.layers, shapes: s.shapes});
  const scene = s => ({...fixtures[s.scene], chip: s.chip, layers: s.layers, shapes: s.shapes});
  function compute(s) {
    const r = extract(layout(s));
    if (!r.ok) return {r, part: null};
    const part = partialAt(r, s.step === null ? Infinity : s.step);
    return {r, part};
  }
  const layersOf = s => [...new Set([...(s.layers ?? []), ...s.shapes.map(x => x.layer)])];

  function explain(before, after, lead) {
    const b = compute(before), a = compute(after);
    const out = [lead];
    if (!a.r.ok || !b.r.ok) return out.join(' ');
    const n0 = b.r.stats.edgeCount, n1 = a.r.stats.edgeCount;
    out.push(n0 === n1 ? T.why.countSame(n1) : T.why.count(n0, n1));
    return out.join(' ');
  }
  function shapeDelta(s0, s1) {
    const parts = [];
    if (!s0 || !s1) return '';
    const moved = s0.x0 !== s1.x0 || s0.y0 !== s1.y0 || s0.x1 !== s1.x1 || s0.y1 !== s1.y1;
    if (moved) {
      const sameSize = width(s0) === width(s1) && height(s0) === height(s1);
      parts.push(T.why.ends(s1.id) + (sameSize ? T.why.lensSame : `${T.why.lens(`${width(s0)}/${height(s0)}`, `${width(s1)}/${height(s1)}`)}${T.why.area(area(s0), area(s1))}${T.why.per(perimeter(s0), perimeter(s1))}`));
    }
    if (s0.layer !== s1.layer) parts.push(T.why.layerMove(s1.id, s0.layer, s1.layer));
    return parts.join(' ');
  }
  function commit(next, message = '') {
    undo.push(clone(st)); if (undo.length > 200) undo.shift();
    redo.length = 0;
    st = next; ui.message = message;
    if (ui.selShape && !st.shapes.some(s => s.id === ui.selShape)) ui.selShape = null;
    render();
  }
  const locked = what => spec?.lock?.includes(what);
  const op = k => { if (ui.challenge) ui.challenge.ops[k] = (ui.challenge.ops[k] ?? 0) + 1; };

  /** Try an edit of one shape; reject invalid geometry with an explanation instead of committing it. */
  function editShape(id, f, lead, kind) {
    const i = st.shapes.findIndex(s => s.id === id);
    if (i < 0) return false;
    const s0 = st.shapes[i], s1 = f(clone(s0));
    const shapes = st.shapes.map((s, j) => (j === i ? s1 : s));
    const v = validateShapes(shapes);
    if (!v.ok) { ui.message = T.rejected + v.errors.map(e => errText(T, e)).join(' · '); render(); return false; }
    const next = {...st, shapes, step: null};
    ui.why = `${lead} ${shapeDelta(s0, s1)} ${explain(st, next, '')}`.trim();
    op(kind);
    commit(next);
    return true;
  }
  const moveShape = (id, dx, dy) => { if (locked('move')) { ui.message = T.locked; render(); return false; } return editShape(id, s => ({...s, x0: s.x0 + dx, x1: s.x1 + dx, y0: s.y0 + dy, y1: s.y1 + dy}), T.why.move(id, dx, dy), 'move'); };
  const resizeShape = (id, dw, dh) => { if (locked('resize')) { ui.message = T.locked; render(); return false; } const s = st.shapes.find(x => x.id === id); return editShape(id, x => ({...x, x1: x.x1 + dw, y1: x.y1 + dh}), T.why.resize(id, fmtRect(s), fmtRect({...s, x1: s.x1 + dw, y1: s.y1 + dh})), 'resize'); };
  const setBounds = (id, b) => { if (locked('resize') && locked('move')) { ui.message = T.locked; render(); return false; } const s = st.shapes.find(x => x.id === id); return editShape(id, x => ({...x, ...b}), T.why.resize(id, fmtRect(s), fmtRect({...s, ...b})), 'bounds'); };
  const setLayer = (id, L) => { if (locked('layer')) { ui.message = T.locked; render(); return false; } const s = st.shapes.find(x => x.id === id); if (!s || s.layer === L) return false; return editShape(id, x => ({...x, layer: L}), T.why.layer(id, s.layer, L), 'layer'); };
  function addShape(r = null) {
    if (locked('add')) { ui.message = T.locked; render(); return false; }
    let n = 1; while (st.shapes.some(s => s.id === `N${n}`)) n++;
    const c = st.chip;
    const s = r ?? {id: `N${n}`, layer: st.layers?.[0] ?? 'M1', x0: c.x0 + 1, y0: c.y1 - 3, x1: c.x0 + 3, y1: c.y1 - 1};
    const shapes = [...st.shapes, s];
    const v = validateShapes(shapes);
    if (!v.ok) { ui.message = T.rejected + v.errors.map(e => errText(T, e)).join(' · '); render(); return false; }
    const next = {...st, shapes, step: null};
    ui.why = explain(st, next, T.why.add(s.id)); ui.selShape = s.id; op('add'); commit(next); return true;
  }
  function removeShape(id) {
    if (locked('remove')) { ui.message = T.locked; render(); return false; }
    if (!st.shapes.some(s => s.id === id)) return false;
    const next = {...st, shapes: st.shapes.filter(s => s.id !== id), step: null};
    ui.why = explain(st, next, T.why.remove(id)); op('remove'); commit(next); return true;
  }
  function setHidden(L, hide) {
    const hidden = hide ? [...new Set([...st.hidden, L])] : st.hidden.filter(x => x !== L);
    ui.why = T.why.filter(L, !hide); commit({...st, hidden});
  }

  function render() {
    const {r, part} = compute(st);
    const sc = scene(st);
    const all = layersOf(st);
    const view = {scene: sc, edges: part ? part.edges : [], pending: Boolean(part && !part.complete), current: part && !part.complete ? part.current : null,
      selShape: ui.selShape, selEdge: ui.selEdge, hidden: st.hidden, fill: ui.fill, showEdges: ui.showEdges, arrows: true,
      partial: part && !part.complete ? {k: part.k, n: part.of} : null, invalid: !r.ok};
    const focused = document.activeElement && boardEl.contains(document.activeElement) ? document.activeElement.dataset?.shape : null;
    boardEl.innerHTML = Board(view, {width: W, height: H, id: 'lab-board-svg', lang, pickable: true});
    if (focused) boardEl.querySelector(`[data-shape="${CSS.escape(focused)}"]`)?.focus({preventScroll: true});
    $('legend').innerHTML = legendHtml(lang, all);
    $('scene').value = st.scene;
    $('fill').checked = ui.fill; $('showEdges').checked = ui.showEdges;
    $('filter').innerHTML = `<legend>${E(T.show)}</legend>${all.map(L => `<label><input type="checkbox" data-layer="${E(L)}"${st.hidden.includes(L) ? '' : ' checked'}> <i class="swatch" style="--c:${layerColor(L)}"></i>${E(L)}</label>`).join('')}`;
    // totals
    if (!r.ok) {
      $('total').innerHTML = `<span>${E(T.invalid)}</span><b class="bad small">${E(r.errors.map(e => errText(T, e)).join(' · '))}</b>`;
    } else {
      const s = r.stats, c = part.counts, done = part.complete;
      const vis = filterView(r, st.hidden);
      const star = done ? '' : '*';
      $('total').innerHTML = `<span>${E(T.out.shapes)}</span><b>${s.shapeCount}</b><span>${E(T.out.layers)}</span><b>${s.layerCount}</b>
        <span>${E(T.out.records)}</span><b>${done ? s.edgeCount : `${c.edges} / ${s.edgeCount}${star}`}</b><span>${E(T.out.hv)}</span><b>${done ? `${s.hCount} · ${s.vCount}` : `${c.h} · ${c.v}${star}`}</b>
        <span>${E(T.out.area)}</span><b>${done ? s.areaSum : '—'}</b><span>${E(T.out.per)}</span><b>${done ? s.perimeterSum : '—'}</b>
        ${st.hidden.length ? `<span>${E(T.out.visible)}</span><b class="small">${vis.shapes} · ${vis.edges} (${vis.h} H · ${vis.v} V)</b><span>${E(T.out.full)}</span><b class="small">${s.shapeCount} · ${s.edgeCount}</b>` : ''}`;
    }
    // selected shape editor
    const sel = st.shapes.find(s => s.id === ui.selShape);
    if (sel) {
      $('edit').innerHTML = `<h4>${E(T.shape)}: ${E(sel.id)} <small class="muted">${E(fmtRect(sel))} · w ${width(sel)} · h ${height(sel)} · area ${area(sel)} · perim ${perimeter(sel)}</small></h4>
        <div class="lab-row"><label>${E(T.layer)} <select data-k="sellayer">${[...new Set([...all, 'M1', 'M2', 'VIA', 'M3'])].map(L => `<option${L === sel.layer ? ' selected' : ''}>${E(L)}</option>`).join('')}</select></label>
        ${['x0', 'y0', 'x1', 'y1'].map(k => `<label>${k} <input data-b="${k}" type="number" step="1" inputmode="numeric" value="${sel[k]}" style="width:4.2em"></label>`).join('')}<button type="button" class="btn small" data-a="apply">${E(T.apply)}</button></div>
        <div class="lab-row"><span class="small muted">${E(T.move)}</span>${[['←', -1, 0], ['→', 1, 0], ['↑', 0, 1], ['↓', 0, -1]].map(([l, dx, dy]) => `<button type="button" class="btn small" data-mv="${dx},${dy}" aria-label="${E(T.move)} ${l}">${l}</button>`).join('')}
        <span class="small muted">${E(T.grow)}</span>${[['w−', -1, 0], ['w+', 1, 0], ['h−', 0, -1], ['h+', 0, 1]].map(([l, dw, dh]) => `<button type="button" class="btn small" data-rs="${dw},${dh}">${l}</button>`).join('')}</div>`;
    } else $('edit').innerHTML = `<p class="small muted">${E(T.shape)}: ${E(T.none)}</p>`;
    // stepper + pseudocode + trace
    const stepNow = r.ok ? (part.complete ? r.trace[r.trace.length - 1] : part.step) : null;
    $('steplog').textContent = r.ok && !part.complete ? T.partial(part.k, part.of, part.counts.edges) : '';
    $('code').innerHTML = PSEUDO[lang].map((line, i) => `<div class="${stepNow?.line === i + 1 || (stepNow?.op === 'shape' && i === 2) ? 'hl' : ''}"><i>${i + 1}</i>${E(line)}</div>`).join('');
    if (r.ok) {
      const upto = part.complete ? r.trace.length : part.k + 1;
      const from = Math.max(0, upto - 10);
      const det = x => x.op === 'edge' ? `${x.edge} · ${x.rec.orient} · ${fmtRec(x.rec)}` : x.op === 'shape' ? `${x.shape}: w ${x.w}, h ${x.h}, area ${x.area}` : x.op === 'group' ? `${x.layer}: ${x.counts.byLayer[x.layer].edges}` : x.op === 'done' ? `${x.edgeCount}` : x.op === 'validate' ? `n = ${x.n}` : '';
      $('trace').innerHTML = `<thead><tr>${T.traceHead.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${r.trace.slice(from, upto).map((x, j) => `<tr class="${from + j === upto - 1 ? 'sel' : ''}"><td>${from + j}</td><td>${x.line}</td><td>${E(T.ops[x.op])}</td><td>${E(det(x))}</td></tr>`).join('')}</tbody>`;
    } else $('trace').innerHTML = '';
    // per-layer table (from the records emitted so far)
    if (r.ok) {
      const bl = part.complete ? r.stats.byLayer : part.counts.byLayer;
      const rows = Object.keys(bl).sort();
      $('layers').innerHTML = `<thead><tr>${T.layerHead.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(L => `<tr${st.hidden.includes(L) ? ' class="muted"' : ''}><th scope="row"><i class="swatch" style="--c:${layerColor(L)}"></i>${E(L)}</th><td>${bl[L].shapes}</td><td>${bl[L].edges}</td><td>${bl[L].h}</td><td>${bl[L].v}</td><td>${bl[L].areaSum}</td></tr>`).join('') || `<tr><td colspan="6">${E(T.none)}</td></tr>`}</tbody>`;
      const recs = part.edges;
      const selRec = recs.find(e => e.id === ui.selEdge) ?? r.edges.find(e => e.id === ui.selEdge);
      $('recinfo').innerHTML = selRec ? `${E(T.selRec)}: <b>${E(selRec.id)}</b> · ${E(selRec.layer)} · ${E(selRec.side)} · ${selRec.orient} · ${E(fmtRec(selRec))} · ${selRec.length}` : '';
      $('recs').innerHTML = `<thead><tr>${T.recHead.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${recs.slice(0, MAX_ROWS).map(e => `<tr data-rec="${E(e.id)}" class="${e.id === ui.selEdge || e.id === view.current ? 'sel' : ''}${st.hidden.includes(e.layer) ? ' muted' : ''}${ui.selShape === e.shape ? ' own' : ''}" tabindex="0"><td>${E(e.id)}</td><td>${E(e.layer)}</td><td>${E(e.side)}</td><td>${e.orient}</td><td>${E(fmtRec(e))}</td><td>${e.length}</td></tr>`).join('')}${recs.length > MAX_ROWS ? `<tr><td colspan="6">${E(T.moreRows(recs.length - MAX_ROWS))}</td></tr>` : ''}</tbody>`;
      // comparison views
      const sameLayerUnique = uniqueSegments(r.edges, {byLayer: true}).length;
      const L0 = r.stats.layers.includes('M1') ? 'M1' : r.stats.layers[0];
      const un = L0 ? unionPerimeter(st.shapes, L0) : null;
      const cm = T.cmpRows;
      const row = (k, v) => `<tr><th scope="row">${E(k[0])}</th><td>${v}</td><td class="small">${E(k[1])}</td></tr>`;
      $('cmp').innerHTML = `<thead><tr>${T.cmpHead.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${row(cm.primary, r.stats.edgeCount)}${row(cm.unique, sameLayerUnique)}${row(cm.formula, legacyBrowserStats(st.shapes).edgeCount)}${L0 ? row(cm.union(L0), un.perimeter) + row(cm.persum(L0), r.stats.byLayer[L0].perimeterSum) : ''}</tbody>`;
    } else { $('layers').innerHTML = ''; $('recs').innerHTML = ''; $('recinfo').textContent = ''; $('cmp').innerHTML = ''; }
    $('status').textContent = ui.message;
    $('why').innerHTML = `<p>${E(ui.why ?? T.why.start)}</p>`;
    if (ui.snapshot) {
      const b = compute(ui.snapshot), a = {r};
      const f = (x, g) => (x.r.ok ? g(x.r.stats) : T.bad);
      const row = (k, g) => `<tr><th scope="row">${E(k)}</th><td>${E(f(b, g))}</td><td>${E(f(a, g))}</td></tr>`;
      const changed = st.shapes.filter(s => { const o = ui.snapshot.shapes.find(x => x.id === s.id); return !o || o.layer !== s.layer || o.x0 !== s.x0 || o.y0 !== s.y0 || o.x1 !== s.x1 || o.y1 !== s.y1; }).map(s => s.id);
      const gone = ui.snapshot.shapes.filter(s => !st.shapes.some(x => x.id === s.id)).map(s => `−${s.id}`);
      $('snapout').innerHTML = `<h4>${E(T.snapTitle)}</h4><table class="contrib"><tbody>${row(T.out.shapes, s => s.shapeCount)}${row(T.out.layers, s => s.layers.join(' '))}${row(T.out.records, s => s.edgeCount)}${row(T.out.hv, s => `${s.hCount} · ${s.vCount}`)}${row(T.out.area, s => s.areaSum)}${row(T.out.per, s => s.perimeterSum)}
        ${row('M1', s => s.byLayer.M1?.edges ?? 0)}<tr><th scope="row">${E(T.snapDiff)}</th><td colspan="2">${E([...changed, ...gone].join(', ') || T.none)}</td></tr></tbody></table>`;
    } else $('snapout').innerHTML = `<p class="small muted">${E(T.snapNone)}</p>`;
    $('banner').hidden = !ui.banner; $('banner').innerHTML = ui.banner;
    onChange(api);
  }

  // pointer: select a shape or an edge; drag a shape (whole DBU steps)
  let drag = null;
  const toLocal = ev => { const svg = boardEl.querySelector('svg'); const b = svg.getBoundingClientRect(); return [(ev.clientX - b.left) * W / b.width, (ev.clientY - b.top) * H / b.height]; };
  const viewNow = () => ({scene: scene(st), partial: null, hidden: st.hidden});
  boardEl.addEventListener('pointerdown', ev => {
    const e = ev.target.closest('[data-edge]');
    if (e) { ui.selEdge = e.dataset.edge; ui.selShape = e.dataset.edge.split(':')[0]; render(); return; }
    const s = ev.target.closest('[data-shape]');
    if (!s) return;
    ui.selShape = s.dataset.shape;
    const w = worldAt(viewNow(), {width: W, height: H}, ...toLocal(ev));
    drag = {id: s.dataset.shape, start: w, dx: 0, dy: 0, orig: clone(st.shapes.find(x => x.id === s.dataset.shape))};
    boardEl.setPointerCapture?.(ev.pointerId); ev.preventDefault();
    render();
  });
  boardEl.addEventListener('pointermove', ev => {
    if (!drag) return;
    const w = worldAt(viewNow(), {width: W, height: H}, ...toLocal(ev));
    const dx = Math.round(w.x - drag.start.x), dy = Math.round(w.y - drag.start.y);
    if (dx === drag.dx && dy === drag.dy) return;
    drag.dx = dx; drag.dy = dy;
    const o = drag.orig;
    const shapes = st.shapes.map(x => (x.id === drag.id ? {...o, x0: o.x0 + dx, x1: o.x1 + dx, y0: o.y0 + dy, y1: o.y1 + dy} : x));
    const r = extract({...layout(st), shapes}, {trace: false});
    boardEl.innerHTML = Board({scene: {...scene(st), shapes}, edges: r.ok ? r.edges : [], selShape: drag.id, hidden: st.hidden, fill: ui.fill, ghost: [o]}, {width: W, height: H, id: 'lab-board-svg', lang, pickable: true});
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.dx || d.dy) moveShape(d.id, d.dx, d.dy); else render();
  };
  boardEl.addEventListener('pointerup', endDrag); boardEl.addEventListener('pointercancel', endDrag);
  boardEl.addEventListener('keydown', ev => {
    const p = ev.target.closest('[data-shape]');
    if (!p) return;
    const d = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1]}[ev.key];
    if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ui.selShape = p.dataset.shape; render(); return; }
    if (!d) return;
    ev.preventDefault();
    ui.selShape = p.dataset.shape;
    if (ev.shiftKey) resizeShape(p.dataset.shape, d[0], d[1]); else moveShape(p.dataset.shape, d[0], d[1]);
  });

  function stepEdge() {
    const {r} = compute(st); if (!r.ok) return;
    const n = r.trace.length - 1;
    // skip bookkeeping-only steps so one press = one emitted record (or the next shape / done)
    let k = st.step === null ? 0 : st.step + 1;
    while (k < n && !['edge', 'done'].includes(r.trace[k].op) && st.step !== null) k++;
    commit({...st, step: k >= n ? null : k});
  }
  function stepShape() {
    const {r} = compute(st); if (!r.ok) return;
    const n = r.trace.length - 1;
    const cur = st.step === null ? -1 : st.step;
    const k = r.trace.findIndex((x, i) => i > cur && x.op === 'group');
    commit({...st, step: k < 0 || k >= n ? null : k});
  }

  root.addEventListener('click', ev => {
    const row = ev.target.closest('[data-rec]');
    if (row) { ui.selEdge = row.dataset.rec; ui.selShape = row.dataset.rec.split(':')[0]; render(); return; }
    const mv = ev.target.closest('[data-mv]'); if (mv && ui.selShape) { const [dx, dy] = mv.dataset.mv.split(',').map(Number); moveShape(ui.selShape, dx, dy); return; }
    const rs = ev.target.closest('[data-rs]'); if (rs && ui.selShape) { const [dw, dh] = rs.dataset.rs.split(',').map(Number); resizeShape(ui.selShape, dw, dh); return; }
    const a = ev.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (a === 'stepEdge') stepEdge();
    if (a === 'stepShape') stepShape();
    if (a === 'all') commit({...st, step: null});
    if (a === 'restart') commit({...st, step: 0});
    if (a === 'undo' && undo.length) { redo.push(clone(st)); st = undo.pop(); ui.message = T.undone; render(); }
    if (a === 'redo' && redo.length) { undo.push(clone(st)); st = redo.pop(); render(); }
    if (a === 'reset') { ui.why = null; commit(fromScene(spec?.scene ?? st.scene), T.resetDone); if (ui.challenge) ui.challenge.ops = {}; }
    if (a === 'add') addShape();
    if (a === 'remove' && ui.selShape) removeShape(ui.selShape);
    if (a === 'apply' && ui.selShape) {
      const b = {};
      for (const k of ['x0', 'y0', 'x1', 'y1']) { const raw = root.querySelector(`[data-b="${k}"]`).value; b[k] = raw.trim() === '' ? NaN : Number(raw); }
      setBounds(ui.selShape, b);
    }
    if (a === 'snap') { ui.snapshot = clone(st); ui.message = T.snapSaved; render(); }
    if (a === 'export') {
      const c = compute(st);
      const blob = new Blob([JSON.stringify({layout: layout(st), ok: c.r.ok, errors: c.r.errors, edges: c.r.edges, stats: c.r.stats}, null, 1)], {type: 'application/json'});
      const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'edges-lab.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    }
    if (a === 'back' && ui.returnTo) { const fn = ui.returnTo; ui.returnTo = null; ui.banner = ''; render(); fn(); }
  });
  root.addEventListener('keydown', ev => { const row = ev.target.closest('[data-rec]'); if (row && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); row.click(); } });
  root.addEventListener('change', ev => {
    const k = ev.target.dataset.k;
    if (k === 'scene') { spec = null; ui.challenge = null; ui.banner = ''; ui.selEdge = null; ui.why = null; ui.selShape = fixtures[ev.target.value].shapes[0]?.id ?? null; commit(fromScene(ev.target.value)); }
    if (k === 'fill') { ui.fill = ev.target.checked; render(); }
    if (k === 'showEdges') { ui.showEdges = ev.target.checked; render(); }
    if (k === 'sellayer' && ui.selShape) setLayer(ui.selShape, ev.target.value);
    if (ev.target.dataset.layer) setHidden(ev.target.dataset.layer, !ev.target.checked);
  });

  const api = {
    getState: () => clone(st),
    result: () => { const c = compute(st); return {ok: c.r.ok, errors: c.r.errors, edges: c.r.edges, stats: c.r.stats, partial: c.part ? !c.part.complete : null, partialEdges: c.part?.edges ?? null, visible: c.r.ok ? filterView(c.r, st.hidden) : null}; },
    snapshot: () => ui.snapshot && clone(ui.snapshot),
    ops: () => clone(ui.challenge?.ops ?? {}),
    activeChallenge: () => ui.challenge?.id ?? null,
    why: () => ui.why,
    selection: () => ({shape: ui.selShape, edge: ui.selEdge}),
    /** Take over a film frame: the exact layout, extraction step, selection and filter on screen (not a chapter preset). */
    load(h, {returnTo = null} = {}) {
      if (!h) return;
      spec = null; ui.challenge = null; ui.returnTo = returnTo; ui.why = null;
      const mm = Math.floor(h.time / 60), ss = String(Math.floor(h.time % 60)).padStart(2, '0');
      ui.banner = `${E(T.fromFilm(h.cueId, `${mm}:${ss}`, h.step !== null))}${returnTo ? ` <button type="button" class="btn small" data-a="back">${E(T.back)}</button>` : ''}`;
      ui.selShape = h.selShape ?? null; ui.selEdge = h.selEdge ?? null;
      commit({scene: fixtures[h.scene] && LAB_SCENES.includes(h.scene) ? h.scene : 'play', chip: clone(h.layout.chip), layers: clone(h.layout.layers), shapes: clone(h.layout.shapes), step: h.step, hidden: clone(h.hidden ?? [])});
    },
    setup(ch) {
      spec = ch.lab; ui.challenge = {id: ch.id, ops: {}}; ui.why = null; ui.selEdge = null;
      ui.banner = E(T.challenge(text.ch[ch.id].title));
      ui.selShape = ch.lab.select ?? fixtures[ch.lab.scene].shapes[0]?.id ?? null;
      commit(fromScene(ch.lab.scene), text.ch[ch.id].goal);
    },
    selectShape(id) { ui.selShape = id; render(); },
    selectEdge(id) { ui.selEdge = id; ui.selShape = id?.split(':')[0] ?? ui.selShape; render(); },
    moveShape, resizeShape, setBounds, setLayer, addShape, removeShape, setHidden,
    stepEdge, stepShape, finish() { commit({...st, step: null}); }, restart() { commit({...st, step: 0}); },
    loadScene(id) { const el = $('scene'); el.value = id; el.dispatchEvent(new Event('change', {bubbles: true})); },
    message: () => ui.message,
    save: () => ({st: clone(st), selShape: ui.selShape, selEdge: ui.selEdge, snapshot: ui.snapshot && clone(ui.snapshot), fill: ui.fill, showEdges: ui.showEdges, v: 1}),
    restore(saved) {
      if (saved?.v !== 1 || !Array.isArray(saved?.st?.shapes) || !fixtures[saved.st.scene]) return;
      ui.selShape = saved.selShape ?? null; ui.selEdge = saved.selEdge ?? null; ui.snapshot = saved.snapshot ?? null; ui.fill = saved.fill !== false; ui.showEdges = saved.showEdges !== false;
      commit(clone(saved.st), '');
    },
  };
  root.querySelector('[data-k="scene"]').value = st.scene;
  render();
  return api;
}
