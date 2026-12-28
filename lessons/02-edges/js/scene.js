// Film scene composition: board + panel + caption for one semantic state. Used by render.html (frame export) and
// by the in-page scene preview. Pure string output from state; no timing logic here. Every number on a panel
// comes from state.report (computed by domain.js in timeline.resolveBoard) or is recomputed here by domain.js.
import {Board, escapeText as E} from './board.js';
import {fmtRec, fmtRect, extract, sceneLayout, uniqueSegments, unionPerimeter, diffRecords, legacyBrowserStats, legacyPythonWidth, polygonEdges, polygonArea, ROT_SIDE} from './domain.js';
import {PSEUDO} from './pseudo.js';
export const FILM_PSEUDO_LINES = () => PSEUDO.zh.length;

const SITE = 'su3037.github.io/pattern-matching-lesson02-edges';

const TXT = {
  zh: {
    brand: 'Su3037 · Pattern Matching Lesson 02', titleWords: ['矩形', '拆', '成', '边'], titleSub: '边与多边形', kicker2: '图形匹配 · 第 2 课', headline: '矩形 → 4 条边',
    contract: ['输入：矩形列表 {id, layer, x0, y0, x1, y1}，整数 DBU，y 向上', '输出：每个矩形 4 条边记录 + 按形状、按层的计数与几何量', '拒绝：零宽/零高、反向、小数、缺字段、重复 ID'],
    fields: {head: ['字段', 'A:bottom'], rows: [['owner', 'A'], ['layer', 'M1'], ['side', 'bottom'], ['orient', 'H'], ['端点', '(2, 2) → (10, 2)'], ['length', '8']], note: ['H：y 相同，从左到右', 'V：x 相同，从下到上']},
    th: {side: '边', o: '方向', ends: '端点', len: '长度', shape: '形状', layer: '层', size: '宽 × 高', add: '新增', run: '累计', shapes: '形状', edges: '记录', h: 'H', v: 'V', area: '面积和', per: '周长和', view: '视图', count: '数量', rows: '记录数'},
    sum: (n) => `长度和 = ${n} = 周长`,
    ops: {validate: '检查输入', init: '建空容器', shape: '算宽、高、面积', edge: '追加一条记录', group: '更新分组', done: '完成'},
    counts: (c) => `记录 ${c.edges} · H ${c.h} · V ${c.v}`,
    summary: (s) => `${s.shapeCount} 个形状 · ${s.layerCount} 个层 · ${s.edgeCount} 条记录 · ${s.hCount} H / ${s.vCount} V`,
    chip: (c) => `芯片 ${c.x1 - c.x0} × ${c.y1 - c.y0} = ${(c.x1 - c.x0) * (c.y1 - c.y0)}：另一个量`,
    sums: (s) => `面积和 ${s.areaSum} · 周长和 ${s.perimeterSum}（每个形状各算各的）`,
    notes: {
      proof: ['每条记录落在矩形的一条边上，四条覆盖整个边界', '宽、高为正 → 没有零长度记录；正好 2 H、2 V', '每条记录带着所有者和层 → 不合并也不丢', '记录数 = 4n 是结论，不是写死的公式'],
      summary: ['先检查，再每个矩形追加 4 条记录', 'H 从左到右，V 从下到上', '记录保留所有者与层，不合并', '计数从记录里数，不写成 4 × n'],
      limits: ['不求并集、不判连通、不做规则检查、不处理多边形', 'D 宽 1 也合法：够不够宽是下一课的问题', '下一课：用这些记录找相对的边、量间距'],
    },
    cx: ['n 个矩形，每个固定 4 次追加：O(n) 时间', '输出 4n 条记录：O(n) 空间', '集合查重复 ID：O(n)', 'k 个层名排序：O(k log k)', '两两比较是后面的算法，不算在这里'],
    counter: {rows: ['主输出（本课）', '同层几何去重', '并集外周长（M1）'], cols: ['视图', '结果'], lines: ['A、B 在 x = 2 相接', 'A:right 与 B:left 坐标相同、所有者不同 → 都保留', '去重、并集回答的是别的问题'], per: (n) => `周长和 ${n}`, seg: (n) => `${n} 段`, up: (n) => `外周长 ${n}`},
    stack: {lines: ['P 在 M1，Q 在 M2，坐标完全相同', '重叠 ≠ 连接', 'Q 改到 M1：只重新分组，坐标不变'], swap: 'Q → M1'},
    invalid: {rows: [['Z', '[3, 1, 3, 4]', '零宽'], ['R', '[6, 1, 4, 3]', 'x 反向'], ['F', '[1, 1, 2.5, 3]', '不是整数'], ['G', 'layer 缺失', '缺字段'], ['A', 'A 后面又一个 A', '重复 ID']], head: ['ID', '输入', '原因'], ok: ['负坐标：合法', '空布局：0 条记录、0 个观测层，不崩溃']},
    poly: {lines: ['L 形：6 个顶点 → 6 条边', '“每个形状 4 条边”只对矩形成立', '包围盒多出一块：面积 18 → 30', '本课接口只收矩形'], edges: (n) => `边 ${n} 条`, area: (a) => `面积 ${a}`},
    order: {head: ['边', '本课', '逆时针走一圈'], note: ['本课：H 从左到右，V 从下到上', '逆时针：上边从右到左、左边从上到下', '这些记录不带外法线；需要就另外推出并标明']},
    union: {lines: ['源伪代码：edges ← ∪ {top, bottom, left, right}', '源代码实际是拼接：A1、A2 相同 → 8 条记录', '并集只剩 4 段，所有者丢了；本课教拼接'], rec: (n) => `记录 ${n}`, seg: (n) => `去重后 ${n} 段`},
    formula: {lines: ['源浏览器代码：edgeCount = shapes.length × 4', '错误实现：top 写在 y0 → 同样 20 条，10 H，10 V', '逐条比较所有者、边、端点 → 找出错的 top'], legacy: (n) => `4 × n = ${n}`, bug: (s) => `有 bug 的实现：${s.n} 条 · ${s.h} H · ${s.v} V`, diff: (n) => `逐条比较：${n} 条 top 端点错误`},
    trunc: {lines: ['源 Python：width() = int(x1 − x0)，不检查输入', 'x1 = 10.5 → 宽悄悄变成 8；x1 = 2 → 宽 0，照样出 4 条边', '本课：整数 DBU、宽高为正，否则报错'], ex: (w) => `int(10.5 − 2) = ${w}`},
    declared: {lines: ['空布局声明 3 个层：M1、M2、VIA', '观测到 0 个层：层从形状里数，不从调色板里数'], decl: '声明', obs: '观测'},
    meta: {names: ['平移', '整数缩放 k = 2', '旋转 90°'], lines: ['端点变；长度、面积、条数不变', '长度 × 2，面积 × 4', 'H、V 互换，bottom 变 right'], before: '之前', after: '之后'},
    filter: {lines: ['隐藏 M1：可见 8 条，布局仍有 20 条', '两个数都标清楚；可见数不能当总数'], vis: '可见', all: '全部'},
    story: {
      layout: ['芯片版图：许多矩形，分在不同的层', '检查器问：够宽吗？离得够远吗？'],
      layers: ['每个形状都属于一个层：M1、M2、VIA'],
      edges: ['检查器不看整块', '它看边：谁面对谁、隔多远', '一个矩形有几条边？'],
      sides: ['bottom、top：y 相同 → H', 'left、right：x 相同 → V'],
      build: ['一个矩形接一个', '每个四条记录', '什么都不合并'],
      shared: ['两个方块并排', '中间那条线属于谁？', '两个都有：8 条记录'],
      stack: ['M1、M2 坐标一样', '仍然是两样东西', '重叠不等于连接', '层是数据，要保留'],
      area: ['A：面积 32，周长 24'],
      polygon: ['L 形呢？', '它有 6 条边', '四条边只对矩形成立', '本课只收矩形'],
      move: ['把 A 挪一点', '端点变了', '长度和周长不变'],
      next: ['下一步：用这些边量间距', '谁面对谁、隔多远', '取决于端点和所有者', '记录对了，计数才有意义', '不要只数 4 × n', '逐条比较记录'],
    },
    end: {lab: '实验台 · 挑战 · 在线 Python', site: SITE, credit: '音乐：We Never (Remix)（若如初见）· Hi Noise / 秋成 · 不在本课的开放许可内'},
  },
  en: {
    brand: 'Su3037 · Pattern Matching Lesson 02', titleWords: ['Rect', 'angles', ' to ', 'edges'], titleSub: 'Edges and polygons', kicker2: 'Pattern matching · Lesson 2', headline: '1 → 4 edges',
    contract: ['Input: rectangles {id, layer, x0, y0, x1, y1}, integer DBU, y up', 'Output: 4 edge records per rectangle + counts by shape and layer, geometry', 'Rejected: zero width/height, reversed, fractional, missing field, duplicate id'],
    fields: {head: ['field', 'A:bottom'], rows: [['owner', 'A'], ['layer', 'M1'], ['side', 'bottom'], ['orient', 'H'], ['endpoints', '(2, 2) → (10, 2)'], ['length', '8']], note: ['H: equal y, written left to right', 'V: equal x, written bottom to top']},
    th: {side: 'side', o: 'orient', ends: 'endpoints', len: 'length', shape: 'shape', layer: 'layer', size: 'w × h', add: 'added', run: 'total', shapes: 'shapes', edges: 'records', h: 'H', v: 'V', area: 'area sum', per: 'perimeter sum', view: 'view', count: 'count', rows: 'records'},
    sum: (n) => `sum of lengths = ${n} = perimeter`,
    ops: {validate: 'validate input', init: 'empty containers', shape: 'width, height, area', edge: 'append one record', group: 'update groups', done: 'done'},
    counts: (c) => `records ${c.edges} · H ${c.h} · V ${c.v}`,
    summary: (s) => `${s.shapeCount} shapes · ${s.layerCount} layers · ${s.edgeCount} records · ${s.hCount} H / ${s.vCount} V`,
    chip: (c) => `chip ${c.x1 - c.x0} × ${c.y1 - c.y0} = ${(c.x1 - c.x0) * (c.y1 - c.y0)}: another quantity`,
    sums: (s) => `area sum ${s.areaSum} · perimeter sum ${s.perimeterSum} (each shape on its own)`,
    notes: {
      proof: ['each record lies on one side; the four cover the whole boundary', 'positive width and height → no zero-length record; exactly 2 H, 2 V', 'each record keeps its owner and layer → nothing merged or lost', 'records = 4n is a consequence, not a hard-coded formula'],
      summary: ['validate first, then append 4 records per rectangle', 'H left to right, V bottom to top', 'records keep owner and layer; never merged', 'count from the records, not as 4 × n'],
      limits: ['no unions, no connectivity, no rule checks, no polygons', 'D with width 1 is valid: wide enough is the next lesson\'s question', 'next lesson: facing edges and spacing from these records'],
    },
    cx: ['n rectangles, a fixed 4 appends each: O(n) time', '4n records out: O(n) space', 'duplicate ids with a set: O(n)', 'sorting k layer names: O(k log k)', 'pairwise comparison is a later algorithm'],
    counter: {rows: ['primary output (this lesson)', 'same-layer geometric dedup', 'union outer perimeter (M1)'], cols: ['view', 'result'], lines: ['A and B touch at x = 2', 'A:right and B:left: same coordinates, different owners → both kept', 'dedup and union answer other questions'], per: (n) => `perimeter sum ${n}`, seg: (n) => `${n} segments`, up: (n) => `outer perimeter ${n}`},
    stack: {lines: ['P on M1, Q on M2, identical coordinates', 'overlap ≠ connection', 'Q moved to M1: regrouped only, coordinates unchanged'], swap: 'Q → M1'},
    invalid: {rows: [['Z', '[3, 1, 3, 4]', 'zero width'], ['R', '[6, 1, 4, 3]', 'reversed x'], ['F', '[1, 1, 2.5, 3]', 'not an integer'], ['G', 'no layer', 'missing field'], ['A', 'a second A', 'duplicate id']], head: ['id', 'input', 'reason'], ok: ['negative coordinates: valid', 'empty layout: 0 records, 0 observed layers, no crash']},
    poly: {lines: ['L shape: 6 vertices → 6 edges', '"4 edges per shape" holds for rectangles only', 'bounding box adds a piece: area 18 → 30', 'this lesson\'s interface takes rectangles only'], edges: (n) => `${n} edges`, area: (a) => `area ${a}`},
    order: {head: ['side', 'this lesson', 'counter-clockwise walk'], note: ['this lesson: H left to right, V bottom to top', 'CCW: top right to left, left top to bottom', 'no outward normal here; derive and label it if needed']},
    union: {lines: ['source pseudocode: edges ← ∪ {top, bottom, left, right}', 'source code concatenates: identical A1, A2 → 8 records', 'a union keeps 4 segments and loses owners; this lesson concatenates'], rec: (n) => `${n} records`, seg: (n) => `${n} segments after dedup`},
    formula: {lines: ['source browser code: edgeCount = shapes.length × 4', 'buggy: top written at y0 → still 20, 10 H, 10 V', 'compare owner, side, endpoints record by record → wrong tops'], legacy: (n) => `4 × n = ${n}`, bug: (s) => `buggy implementation: ${s.n} records · ${s.h} H · ${s.v} V`, diff: (n) => `record by record: ${n} tops with wrong endpoints`},
    trunc: {lines: ['source Python: width() = int(x1 − x0), no input check', 'x1 = 10.5 → width silently 8; x1 = 2 → width 0, still 4 edges', 'this lesson: integer DBU, positive width and height, else an error'], ex: (w) => `int(10.5 − 2) = ${w}`},
    declared: {lines: ['the empty layout declares 3 layers: M1, M2, VIA', 'it observes 0: count layers from shapes, not from the palette'], decl: 'declared', obs: 'observed'},
    meta: {names: ['translate', 'integer scale k = 2', 'rotate 90°'], lines: ['endpoints move; lengths, areas, count do not', 'lengths × 2, areas × 4', 'H and V swap, bottom becomes right'], before: 'before', after: 'after'},
    filter: {lines: ['hide M1: 8 visible, the layout still has 20', 'label both; never report visible as total'], vis: 'visible', all: 'all'},
    story: {
      layout: ['a chip layout: many rectangles on different layers', 'a checker asks: wide enough? far enough apart?'],
      layers: ['every shape belongs to a layer: M1, M2, VIA'],
      edges: ['a checker does not look at a block', 'it looks at edges: which faces which, how far', 'how many edges is one rectangle?'],
      sides: ['bottom, top: equal y → H', 'left, right: equal x → V'],
      build: ['one rectangle after another', 'four records each', 'nothing merged'],
      shared: ['two squares side by side', 'whose is the line between them?', 'both of theirs: 8 records'],
      stack: ['same coordinates on M1 and M2', 'still two different things', 'overlap is not connection', 'the layer is data: keep it'],
      area: ['A: area 32, perimeter 24'],
      polygon: ['and an L shape?', 'it has 6 edges', 'four edges hold for rectangles only', 'this lesson takes rectangles only'],
      move: ['move A a little', 'the endpoints change', 'lengths and perimeter do not'],
      next: ['next: these edges measure spacing', 'which faces which, how far', 'depends on endpoints and owners', 'counts mean something only if records are right', 'don\'t just count 4 × n', 'compare record by record'],
    },
    end: {lab: 'Lab · Challenges · Online Python', site: SITE, credit: 'Music: We Never (Remix) · Hi Noise / Qiucheng · not covered by this lesson\'s open licence'},
  },
};

const num = v => `<b class="num">${E(v)}</b>`;
const list = (items, reveal, cls = 'notes') => `<ul class="${cls}">${items.map((x, i) => `<li class="${i < reveal ? 'on' : 'off'}">${E(x)}</li>`).join('')}</ul>`;
const tbl = (head, rows, cls = '') => `<table class="tbl ${cls}"><tr>${head.map(h => `<th>${E(h)}</th>`).join('')}</tr>${rows.join('')}</table>`;
const tr = (cells, cls = 'on') => `<tr class="${cls}">${cells.map(c => `<td>${c}</td>`).join('')}</tr>`;
const stats = (FX, id) => extract(sceneLayout(FX[id])).stats;

// Film-width version of PSEUDO (same 10 lines, same numbering as the trace; shortened so nothing wraps at 1080p).
const PSEUDO_FILM = {
  zh: ['检查全部矩形（ID、层、整数、x0<x1、y0<y1）', 'edges ← []；by_layer ← {}；by_shape ← {}', 'for 每个矩形 s：', '  w ← x1−x0；h ← y1−y0；area ← w·h', '  记 bottom  H (x0,y0)→(x1,y0)', '  记 top     H (x0,y1)→(x1,y1)', '  记 left    V (x0,y0)→(x0,y1)', '  记 right   V (x1,y0)→(x1,y1)', '  按形状、按层分组（+1 形状，+4 条）', 'return edges, 分组, 统计'],
  en: ['validate every rectangle', 'edges ← []; by_layer ← {}; by_shape ← {}', 'for each rectangle s:', '  w ← x1−x0; h ← y1−y0; area ← w·h', '  emit bottom  H (x0,y0)→(x1,y0)', '  emit top     H (x0,y1)→(x1,y1)', '  emit left    V (x0,y0)→(x0,y1)', '  emit right   V (x1,y0)→(x1,y1)', '  group by shape and layer (+1, +4)', 'return edges, groups, stats'],
};
function code(lang, active) {
  return `<pre class="code">${PSEUDO_FILM[lang].map((line, i) => `<div class="${active.includes(i + 1) ? 'hl' : ''}"><i>${i + 1}</i>${E(line)}</div>`).join('')}</pre>`;
}
function recRows(recs, t, cur = null) {
  return tbl([t.th.side, t.th.o, t.th.ends, t.th.len], recs.map(e => tr([E(e.id), E(e.orient), E(fmtRec(e)), num(e.length)], e.id === cur ? 'cur' : 'on')));
}
function layerTable(st, t, hide = []) {
  const rows = Object.entries(st.byLayer).map(([L, v]) => tr([E(L), num(v.shapes), num(v.edges), num(v.h), num(v.v), num(v.areaSum), num(v.perimeterSum)], hide.includes(L) ? 'off' : 'on'));
  return tbl([t.th.layer, t.th.shapes, t.th.edges, t.th.h, t.th.v, t.th.area, t.th.per], rows);
}

const PANELS = {
  walk: (s) => `<p class="walk-step num">${E(s.lang === 'zh' ? `第 ${Number(s.panel.step.slice(1))} 步，共 9 步` : `Step ${Number(s.panel.step.slice(1))} of 9`)}</p>`,
  title(s, t) {
    const n = s.panel.shown === undefined ? Infinity : s.panel.shown;
    const head = t.titleWords.map((w, i) => `<span class="${i < n ? 'on' : 'off'}">${E(w)}</span>`).join('');
    return `<div class="title-card"><div class="kicker">${E(s.filmTitle)}</div><h1 class="latin">${head}</h1><div class="hpwl" style="opacity:${n > 3 ? 1 : 0}">${E(t.headline)}</div><p style="opacity:${n > 4 ? 1 : 0}">${E(t.kicker2)} · ${E(t.titleSub)}</p></div>`;
  },
  story: (s, t) => list(t.story[s.panel.set], s.panel.reveal, 'story'),
  end: (s, t) => `<div class="end-card"><div class="kicker">${E(s.filmTitle)}</div><h1>${E(t.end.lab)}</h1><p class="site">${E(t.end.site)}</p><p class="credit ${s.panel.credit ? 'on' : 'off'}">${E(t.end.credit)}</p></div>`,
  notes: (s, t) => list(t.notes[s.panel.set], s.panel.reveal),
  contract: (s, t) => list(t.contract, s.panel.reveal) + `<div class="eq">${E(t.summary(s.report.stats))}</div>`,
  recordFields(s, t) {
    const f = t.fields;
    return tbl(f.head, f.rows.map(([k, v]) => tr([E(k), `<b class="num">${E(v)}</b>`]))) + list(f.note, s.panel.step + 1);
  },
  records(s, t) {
    const r = s.report, recs = r.edges.filter(e => e.shape === s.panel.shape).slice(0, s.panel.upto);
    const sum = recs.reduce((a, e) => a + e.length, 0);
    const per = r.stats.perimeters[s.panel.shape];
    return recRows(recs, t, s.board.selEdge) + (s.panel.sum || s.panel.story ? `<div class="eq big">${E(t.sum(sum === per ? per : sum))}</div>` : '');
  },
  code(s, t) {
    const r = s.report, st = r.trace[r.k];
    const what = st?.op === 'edge' ? `${st.edge} · ${st.rec.orient} · ${fmtRec(st.rec)}` : st?.op === 'shape' ? `${st.shape}: ${st.w} × ${st.h} = ${st.area}` : '';
    return code(s.lang, st ? [st.line] : []) + `<div class="eq big">${E(t.ops[st?.op] ?? '')}${what ? ` · ${E(what)}` : ''}</div><div class="eq">${E(t.counts(st?.counts ?? {edges: 0, h: 0, v: 0}))}</div>`;
  },
  exec(s, t) {
    const r = s.report, done = new Set(r.trace.slice(0, r.k + 1).filter(x => x.op === 'group').map(x => x.shape));
    let run = 0;
    const rows = r.layout.shapes.map(sh => { const ok = done.has(sh.id); if (ok) run += 4; return tr([E(sh.id), E(sh.layer), E(`${sh.x1 - sh.x0} × ${sh.y1 - sh.y0}`), ok ? num(4) : '', ok ? num(run) : ''], ok ? 'on' : 'off'); });
    const c = r.trace[r.k].counts;
    return tbl([t.th.shape, t.th.layer, t.th.size, t.th.add, t.th.run], rows) + `<div class="eq big">${E(r.partial ? t.counts(c) : t.summary(r.stats))}</div>`;
  },
  layerStats(s, t) {
    const st = s.report.stats, n = s.panel.reveal;
    return layerTable(st, t) + `<div class="eq big">${E(t.summary(st))}</div>` + (n >= 2 || s.panel.story ? `<div class="eq">${E(t.sums(st))}</div>` : '') + (n >= 3 ? `<div class="note">${E(t.chip(s.report.layout.chip))}</div>` : '');
  },
  complexity: (s, t) => list(t.cx, s.panel.reveal === 1 ? 2 : 5),
  counter(s, t) {
    const r = s.report, C = t.counter, k = s.panel.step;
    const shapes = r.layout.shapes;
    const rows = [tr([E(C.rows[0]), `${num(r.stats.edgeCount)} · ${E(C.per(r.stats.perimeterSum))}`], 'cur')];
    if (k >= 2) rows.push(tr([E(C.rows[1]), E(C.seg(uniqueSegments(r.edges).length))]), tr([E(C.rows[2]), E(C.up(unionPerimeter(shapes, 'M1').perimeter))]));
    return list(C.lines, k + 1) + tbl(C.cols, rows);
  },
  stack(s, t) {
    const st = s.report.stats;
    return list(t.stack.lines, s.panel.step === 0 ? 2 : 3) + layerTable(st, t) + `<div class="eq big">${E(t.summary(st))}${s.panel.swap ? ` · ${E(t.stack.swap)}` : ''}</div>`;
  },
  invalid(s, t) {
    const I = t.invalid;
    return tbl(I.head, I.rows.map(r => tr([E(r[0]), E(r[1]), `<b class="bad">${E(r[2])}</b>`]))) + (s.panel.step >= 1 ? list(I.ok, 2) + `<div class="eq">${E(t.summary(s.report.stats))}</div>` : '');
  },
  polygon(s, t) {
    const v = s.report.polygon.vertices, P = t.poly;
    const pe = polygonEdges(v), a = polygonArea(v);
    const xs = v.map(p => p[0]), ys = v.map(p => p[1]);
    const bb = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
    return list(P.lines, s.panel.step === 0 ? 2 : 4) + `<div class="eq big">${E(P.edges(pe.length))} · ${E(P.area(a))}${s.panel.step >= 1 ? ` → ${E(String(bb))}` : ''}</div>`;
  },
  order(s, t) {
    const O = t.order, recs = s.report.edges.filter(e => e.shape === 'A');
    const ccw = {bottom: e => [e.x0, e.y0, e.x1, e.y1], right: e => [e.x0, e.y0, e.x1, e.y1], top: e => [e.x1, e.y1, e.x0, e.y0], left: e => [e.x1, e.y1, e.x0, e.y0]};
    const rows = recs.map(e => { const c = ccw[e.side](e); return tr([E(e.side), E(fmtRec(e)), E(`(${c[0]}, ${c[1]}) → (${c[2]}, ${c[3]})`)], (e.side === 'top' || e.side === 'left') ? 'cur' : 'on'); });
    return tbl(O.head, rows) + list(O.note, s.panel.step + 1);
  },
  union(s, t) {
    const r = s.report, U = t.union;
    return list(U.lines, s.panel.step + 1) + `<div class="eq big">${E(U.rec(r.edges.length))}${s.panel.step >= 2 ? ` · ${E(U.seg(uniqueSegments(r.edges).length))}` : ''}</div>`;
  },
  formula(s, t) {
    const r = s.report, F = t.formula, k = s.panel.step;
    let out = list(F.lines, k + 1) + `<div class="eq big">${E(F.legacy(legacyBrowserStats(r.layout.shapes).edgeCount))}</div>`;
    if (k >= 1 && r.wrongEdges) {
      const w = r.wrongEdges;
      out += `<div class="eq">${E(F.bug({n: w.length, h: w.filter(e => e.orient === 'H').length, v: w.filter(e => e.orient === 'V').length}))}</div>`;
      if (k >= 2) out += `<div class="warn">${E(F.diff(diffRecords(w, r.edges).problems.filter(p => p.code === 'endpoints').length))}</div>`;
    }
    return out;
  },
  trunc: (s, t) => list(t.trunc.lines, s.panel.step + 1) + `<div class="eq big">${E(t.trunc.ex(legacyPythonWidth({x0: 2, x1: 10.5})))}</div>`,
  declared(s, t) {
    const st = s.report.stats, D = t.declared;
    return list(D.lines, s.panel.step + 1) + tbl([D.decl, D.obs], [tr([E((st.declaredLayers ?? []).join(', ')), num(st.layerCount)])]) + `<div class="eq">${E(t.summary(st))}</div>`;
  },
  meta(s, t) {
    const M = t.meta, k = s.panel.step, r = s.report;
    const orig = stats(s.fixtures, r.scene), now = r.stats;
    const id = 'A';
    const a0 = s.fixtures[r.scene].shapes.find(x => x.id === id), a1 = r.layout.shapes.find(x => x.id === id);
    const head = [M.names[k], M.before, M.after];
    const rows = [tr([E('A'), E(fmtRect(a0)), E(fmtRect(a1))]), tr([E(t.th.area), num(orig.areas[id]), num(now.areas[id])]), tr([E(t.th.per), num(orig.perimeters[id]), num(now.perimeters[id])]), tr([E(t.th.rows), num(orig.edgeCount), num(now.edgeCount)])];
    if (k === 2) rows.push(tr([E('bottom →'), E('H'), E(`${ROT_SIDE.bottom} · ${r.edges.find(e => e.id === 'A:bottom')?.orient}`)]));
    return tbl(head, rows) + list([M.lines[k]], 1);
  },
  filter(s, t) {
    const r = s.report, F = t.filter, hide = s.panel.hide;
    const vis = r.edges.filter(e => !hide.includes(e.layer)).length;
    return layerTable(r.stats, t, hide) + `<div class="eq big">${E(F.vis)} ${num(vis)} · ${E(F.all)} ${num(r.stats.edgeCount)}</div>` + list(F.lines, s.panel.step + 1);
  },
};

export function Scene(state, script, {lang = 'zh', captions = true, fixtures = null} = {}) {
  const t = TXT[lang];
  const cue = script.cues[state.cueIndex];
  const chapter = script.chapters[state.chapter][lang];
  const s = {...state, lang, filmTitle: script.title[lang], fixtures};
  let boards = '';
  if (state.panel.kind === 'walk') boards = walkStage(state, lang);
  else if (state.board && state.layout === 'wide') boards = `<div class="boards wide">${Board(state.board, {width: 1110, height: 776, id: 'film-board', lang, font: 22})}</div>`;
  else if (state.board) boards = `<div class="boards one ${state.layout === 'title' ? 'faded' : ''}">${Board(state.board, {width: 1060, height: 706, id: 'film-board', lang, font: 22})}</div>`;
  const panel = PANELS[state.panel.kind](s, t);
  const cap = captions && state.caption ? `<div class="caption"><div class="shade"></div><p class="main">${E(state.caption[lang])}</p>${lang === 'zh' && state.caption.en ? `<p class="second">${E(state.caption.en)}</p>` : ''}</div>` : '';
  const pcls = state.panel.kind === 'walk' ? ' walk' : !state.board ? ' full' : state.layout === 'wide' ? ' narrow' : '';
  return `<section class="film-frame layout-${state.layout}" data-cue="${state.cueId}" lang="${lang === 'zh' ? 'zh-CN' : 'en'}"><header><span class="brand">${E(t.brand)}</span><span class="chap">${E(chapter)}</span><span class="film">${E(script.title[lang].split(' · ')[0])}</span></header>${boards}<div class="panel${pcls}"><h2>${E(cue.title[lang])}</h2>${panel}</div>${cap}</section>`;
}

const WALK = {zh: {missing: '（实验台截图尚未录制：运行 scripts/record-walk.mjs）'}, en: {missing: '(Lab screenshots not recorded yet: run scripts/record-walk.mjs)'}};
const CURSOR = '<path d="M0 0 L0 30 L8 23 L13.5 35 L18.5 33 L13 21.5 L23 21.5 Z" fill="#fffdf8" stroke="#0b1b1f" stroke-width="2" stroke-linejoin="round"/>';
function walkStage(state, lang) {
  const w = state.walk;
  if (!w) return `<div class="walk-stage"><div class="walk-missing">${E(WALK[lang].missing)}</div></div>`;
  const W = 1380, H = Math.round(W * w.viewport.h / w.viewport.w);
  const [fx, fy, fw] = w.focus ?? [0, 0, w.viewport.w, w.viewport.h];
  const k = W / fw;
  const [cx0, cy0] = w.cursor ?? [w.viewport.w / 2, w.viewport.h / 2];
  const cx = (cx0 - fx) * k, cy = (cy0 - fy) * k;
  const ring = w.click == null ? '' : `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(12 + 40 * w.click).toFixed(1)}" fill="none" stroke="#ddbd78" stroke-width="4" opacity="${(1 - w.click).toFixed(3)}"/>`;
  return `<div class="walk-stage"><div class="walk-chrome"><i></i><i></i><i></i><span>${SITE}/${lang === 'en' ? '?lang=en' : ''}</span></div>
    <div class="walk-shot" style="width:${W}px;height:${H}px"><img src="${E(w.img)}" style="left:${(-fx * k).toFixed(1)}px;top:${(-fy * k).toFixed(1)}px;width:${(w.viewport.w * k).toFixed(1)}px;height:${(w.viewport.h * k).toFixed(1)}px" alt="">
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ring}<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(1.25)">${CURSOR}</g></svg></div></div>`;
}

export {TXT as SCENE_TEXT};
