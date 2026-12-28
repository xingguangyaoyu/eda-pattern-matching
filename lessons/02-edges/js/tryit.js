// Checkpoint questions for the four films, and the small edge-extraction model in the "Try it" panel.
// Every record, count, length and area the panel shows comes from domain.js (the same code as the lab).
// The panel works on its own copy of a scene; it never changes the film or the main lab.
import {extract, sceneLayout, partialAt, filterView, uniqueSegments, unionPerimeter, polygonEdges, polygonArea, translate, scale, clone, fmtRec, width, height, area, perimeter, WRONG, diffRecords, edgesOf} from './domain.js';
import {Board, escapeText as E} from './board.js';

const t2 = (zh, en) => ({zh, en});

// after: the cue whose end is the pause point. answer: index of the correct option (tests/checkpoints.test.mjs
// recomputes every answer with domain.js).
export const CHECKPOINTS = {
  story: [
    {id: 'four', after: 's04', short: t2('一个矩形几条边记录？', 'How many records per rectangle?'),
      q: t2('矩形 A 在 M1 上，(2, 2)–(10, 6)。提取边以后，它会产生几条边记录？', 'Rectangle A on M1 spans (2, 2)–(10, 6). How many edge records does extracting it produce?'),
      options: [t2('2 条', '2'), t2('4 条', '4'), t2('8 条', '8'), t2('1 条', '1')], answer: 1, check: {kind: 'count', scene: 'A', options: [2, 4, 8, 1]},
      hints: [t2('只数了水平的两条：竖直的左右两边呢？', 'That counts only the two horizontal sides: what about left and right?'), null, t2('8 是四个角各两个端点的数目：端点不是边。', '8 is the number of endpoints (two per side): endpoints are not edges.'), t2('一个矩形的边界不止一条线段。', 'A rectangle\'s boundary is more than one segment.')],
      explain: t2('底、顶、左、右各一条：4 条记录，2 条 H、2 条 V。', 'Bottom, top, left and right, one each: 4 records, 2 H and 2 V.'),
      try: {title: t2('点一条边，看它的记录', 'Pick a side and read its record'), scene: 'A', controls: ['sides']}},
    {id: 'shared', after: 's08', short: t2('共享一条边，记录会少吗？', 'Does a shared side reduce the count?'),
      q: t2('两个 2 × 2 的方块在 M1 上紧挨着，共用 x = 2 那条边。主输出里一共有几条边记录？', 'Two 2 × 2 squares on M1 touch along x = 2. How many edge records does the primary output contain?'),
      options: [t2('6 条', '6'), t2('7 条', '7'), t2('8 条', '8'), t2('4 条', '4')], answer: 2, check: {kind: 'count', scene: 'shared', options: [6, 7, 8, 4]},
      hints: [t2('6 条是合并以后外轮廓的段数：那是另一个问题。', '6 is the number of pieces in the merged outline: a different question.'), t2('7 条是把相同端点去重以后的数目：会丢掉一个主人。', '7 is what geometric dedup gives: one owner gets lost.'), null, t2('每个方块自己就有 4 条。', 'Each square alone already has 4.')],
      explain: t2('每个矩形 4 条，按主人分开：8 条。A:right 和 B:left 坐标相同，但主人不同，都保留。', 'Four per rectangle, kept by owner: 8. A:right and B:left have the same coordinates but different owners, so both stay.'),
      try: {title: t2('让两个方块贴上或分开，比较三种计数', 'Make the squares touch or part, and compare three counts'), scene: 'shared', controls: ['touch']}},
    {id: 'move', after: 's12', short: t2('平移后周长变吗？', 'Does moving change the perimeter?'),
      q: t2('把 A 平移 (+3, +1)。它的周长是多少？', 'Translate A by (+3, +1). What is its perimeter?'),
      options: [t2('24', '24'), t2('32', '32'), t2('28', '28'), t2('30', '30')], answer: 0, check: {kind: 'movePer', scene: 'A', shape: 'A', d: [3, 1], options: [24, 32, 28, 30]},
      hints: [null, t2('32 是面积：8 × 4。', '32 is the area: 8 × 4.'), t2('平移不改变宽和高。', 'A translation does not change width or height.'), t2('只是加上了平移量 3 + 1？长度不会因为位置变。', 'Adding the offsets 3 + 1? Lengths do not depend on position.')],
      explain: t2('平移只改端点：宽 8、高 4 不变，周长 2 × (8 + 4) = 24，4 条记录的长度 8、8、4、4 也不变。', 'A translation moves the endpoints only: width 8 and height 4 stay, so the perimeter is 2 × (8 + 4) = 24, and the record lengths stay 8, 8, 4, 4.'),
      try: {title: t2('平移 A，看端点和长度', 'Translate A and watch endpoints and lengths'), scene: 'A', controls: ['move']}},
  ],
  concise: [
    {id: 'left', after: 'k03', short: t2('A 的左边是哪条记录？', 'Which record is A\'s left side?'),
      q: t2('A = (2, 2)–(10, 6)。按本课的约定，left 记录是哪一个？', 'A = (2, 2)–(10, 6). By this lesson\'s convention, which is the left record?'),
      options: [t2('V，(2, 2) → (2, 6)', 'V, (2, 2) → (2, 6)'), t2('H，(2, 2) → (10, 2)', 'H, (2, 2) → (10, 2)'), t2('V，(2, 6) → (2, 2)', 'V, (2, 6) → (2, 2)'), t2('V，(10, 2) → (10, 6)', 'V, (10, 2) → (10, 6)')], answer: 0,
      check: {kind: 'record', scene: 'A', edge: 'A:left', options: [['V', 2, 2, 2, 6], ['H', 2, 2, 10, 2], ['V', 2, 6, 2, 2], ['V', 10, 2, 10, 6]]},
      hints: [null, t2('这是 bottom：y 相同，是水平边。', 'That is the bottom: equal y, a horizontal edge.'), t2('位置对，但竖直边约定从下到上写。', 'Right place, but vertical records are written bottom to top.'), t2('x = 10 是 right。', 'x = 10 is the right side.')],
      explain: t2('左边在 x = x0 = 2，是竖直边（x 相同），从下到上：(2, 2) → (2, 6)，长度 = 高 = 4。', 'The left side lies at x = x0 = 2; it is vertical (equal x), written bottom to top: (2, 2) → (2, 6), length = height = 4.'),
      try: {title: t2('点一条边，看它的记录', 'Pick a side and read its record'), scene: 'A', controls: ['sides']}},
    {id: 'shared', after: 'k09', short: t2('共享边的两个方块', 'Two squares sharing a side'),
      q: t2('A = [0, 0, 2, 2] 和 B = [2, 0, 4, 2] 都在 M1。主输出有几条记录？周长和是多少？', 'A = [0, 0, 2, 2] and B = [2, 0, 4, 2], both on M1. How many records, and what perimeter sum?'),
      options: [t2('7 条，周长和 14', '7 records, perimeter sum 14'), t2('6 条，周长和 12', '6 records, perimeter sum 12'), t2('8 条，周长和 16', '8 records, perimeter sum 16'), t2('8 条，周长和 12', '8 records, perimeter sum 12')], answer: 2,
      check: {kind: 'countPer', scene: 'shared', options: [[7, 14], [6, 12], [8, 16], [8, 12]]},
      hints: [t2('把 A:right 和 B:left 合成一条，就丢了一个主人。', 'Merging A:right and B:left loses one owner.'), t2('12 是合并后外轮廓的周长：另一个问题。', '12 is the perimeter of the merged outline: another question.'), null, t2('记录数对了；周长和是每个形状各算一遍再相加。', 'The count is right; the perimeter sum adds each shape\'s own perimeter.')],
      explain: t2('8 条记录、周长和 2 × 8 = 16。并集的外周长是 12，几何去重是 7 条：它们回答的是别的问题。', '8 records and a perimeter sum of 2 × 8 = 16. The union\'s outer perimeter is 12 and geometric dedup gives 7: those answer other questions.'),
      try: {title: t2('让两个方块贴上或分开，比较三种计数', 'Make the squares touch or part, and compare three counts'), scene: 'shared', controls: ['touch']}},
    {id: 'layer', after: 'k10', short: t2('换层以后计数', 'Counts after a layer change'),
      q: t2('P 在 M1、Q 在 M2，坐标完全相同。把 Q 改到 M1，一共几条记录？M1 组有几条？', 'P on M1 and Q on M2 have identical coordinates. Move Q to M1: how many records in total, and how many in the M1 group?'),
      options: [t2('共 4 条，M1 组 4 条', '4 in total, 4 in M1'), t2('共 8 条，M1 组 8 条', '8 in total, 8 in M1'), t2('共 8 条，M1 组 4 条', '8 in total, 4 in M1'), t2('共 4 条，M1 组 8 条', '4 in total, 8 in M1')], answer: 1,
      check: {kind: 'layerSwap', scene: 'stack', shape: 'Q', to: 'M1', options: [[4, 4], [8, 8], [8, 4], [4, 8]]},
      hints: [t2('同层、同坐标也不合并：主人不同。', 'Same layer and coordinates still do not merge: different owners.'), null, t2('Q 的 4 条记录跟着它进了 M1 组。', 'Q\'s 4 records move into the M1 group with it.'), t2('总数不会比组里的数还少。', 'The total cannot be smaller than one group.')],
      explain: t2('换层只改变分组：总数仍是 8，M1 组从 4 变成 8，M2 组变成 0；没有一个坐标改变。', 'A layer change only regroups: the total stays 8, the M1 group goes from 4 to 8 and M2 to 0; no coordinate changes.'),
      try: {title: t2('切换 Q 的层，看分组', 'Switch Q\'s layer and watch the groups'), scene: 'stack', controls: ['layer'], shape: 'Q'}},
    {id: 'poly', after: 'k12', short: t2('L 形有几条边？', 'How many edges does an L have?'),
      q: t2('一个简单的 L 形多边形（直角、不自交）的边界有几条边？', 'How many boundary edges does a simple L-shaped polygon (right angles, no self-crossing) have?'),
      options: [t2('4 条', '4'), t2('6 条', '6'), t2('8 条', '8'), t2('5 条', '5')], answer: 1, check: {kind: 'polygon', scene: 'lshape', options: [4, 6, 8, 5]},
      hints: [t2('4 条是它的外接矩形：那会把缺角填满。', '4 is its bounding box: that fills in the notch.'), null, t2('数一数拐角：6 个拐角就有 6 条边。', 'Count the corners: 6 corners, 6 edges.'), t2('直角多边形的边数总是偶数。', 'A right-angled polygon always has an even number of edges.')],
      explain: t2('6 条。矩形是多边形的特例；“每个形状 4 条边”只对矩形成立，所以本课的接口只接受矩形，不把多边形换成外接矩形。', 'Six. A rectangle is a special polygon; "four edges per shape" holds for rectangles only, so this lesson\'s interface accepts rectangles and never swaps a polygon for its bounding box.'),
      try: {title: t2('比较 L 形和它的外接矩形', 'Compare the L with its bounding box'), scene: 'lshape', controls: ['polygon']}},
  ],
  advanced: [
    {id: 'swap', after: 'a03', short: t2('只查总数能发现错吗？', 'Does a count test catch it?'),
      q: t2('一个有错的实现把 top 写在 y0（和 bottom 重合）。测试只检查 edge_count == 20 和 H、V 各 10。它能发现错误吗？', 'A buggy implementation writes top at y0 (on top of bottom). A test checks only edge_count == 20 and 10 H, 10 V. Does it catch the bug?'),
      options: [t2('能', 'Yes'), t2('不能', 'No')], answer: 1, check: {kind: 'swap', scene: 'tiny', options: ['yes', 'no']},
      hints: [t2('数一数错实现的记录：还是每个形状 4 条，2 H 2 V。', 'Count the buggy records: still 4 per shape, 2 H and 2 V.'), null],
      explain: t2('不能：错实现也有 20 条、10 H、10 V。要逐条比较主人、边名和端点，才能发现 5 条 top 记录坐标错了。', 'No: the buggy output also has 20 records, 10 H and 10 V. Only comparing owner, side and endpoints record by record finds the 5 wrong top records.'),
      try: {title: t2('切换正确 / 有错的实现，逐条比较', 'Switch correct / buggy, compare record by record'), scene: 'tiny', controls: ['bug']}},
    {id: 'scale', after: 'a06', short: t2('放大两倍后的面积', 'Area after scaling by 2'),
      q: t2('把整个版图的坐标都乘以 2。A 的面积变成多少？', 'Multiply every coordinate of the layout by 2. What is A\'s area now?'),
      options: [t2('64', '64'), t2('128', '128'), t2('32', '32'), t2('256', '256')], answer: 1, check: {kind: 'scaleArea', scene: 'tiny', shape: 'A', k: 2, options: [64, 128, 32, 256]},
      hints: [t2('64 是只乘了一次 2：宽和高都乘了 2。', '64 multiplies by 2 once: both width and height doubled.'), null, t2('坐标变了，面积不可能不变。', 'The coordinates changed; the area cannot stay the same.'), t2('256 是乘了 8：面积乘的是 k²。', '256 multiplies by 8: area scales by k².')],
      explain: t2('宽 16、高 8，面积 128 = 32 × 2²。边长乘 k，面积乘 k²，记录数不变。', 'Width 16, height 8, area 128 = 32 × 2². Lengths scale by k, areas by k², and the record count stays the same.'),
      try: {title: t2('改缩放倍数 k', 'Change the scale factor k'), scene: 'tiny', controls: ['scale'], shape: 'A'}},
    {id: 'filter', after: 'a07', short: t2('筛选后的计数', 'Counts under a filter'),
      q: t2('在源例子里隐藏 M1。可见的记录有几条？整个版图的记录有几条？', 'Hide M1 in the source example. How many records are visible, and how many does the whole layout have?'),
      options: [t2('可见 8，全部 20', '8 visible, 20 in total'), t2('可见 8，全部 8', '8 visible, 8 in total'), t2('可见 12，全部 20', '12 visible, 20 in total'), t2('可见 20，全部 20', '20 visible, 20 in total')], answer: 0,
      check: {kind: 'filter', scene: 'tiny', hide: ['M1'], options: [[8, 20], [8, 8], [12, 20], [20, 20]]},
      hints: [null, t2('筛选只是不画，数据没有删。', 'A filter only stops drawing; no data is deleted.'), t2('12 是 M1 自己的记录数：被隐藏的那些。', '12 is M1\'s own records: the hidden ones.'), t2('隐藏了一个层，可见数一定会少。', 'Hiding a layer must reduce the visible count.')],
      explain: t2('M2 和 VIA 各 4 条：可见 8 条。整个版图仍是 20 条。两个数都要标清楚，不能用可见数代替全部。', 'M2 and VIA have 4 each: 8 visible. The layout still has 20. Label both; never report the visible count as the total.'),
      try: {title: t2('勾选要显示的层', 'Tick the layers to show'), scene: 'tiny', controls: ['filter']}},
  ],
  lab: [
    {id: 'step', after: 'w03', short: t2('两个形状以后有几条？', 'How many after two shapes?'),
      q: t2('从头开始，按“单步：一个形状”两次（处理完 A 和 B）。已经记录了几条边？', 'From the start, press "Step: one shape" twice (A and B done). How many records have been emitted?'),
      options: [t2('2 条', '2'), t2('4 条', '4'), t2('8 条', '8'), t2('20 条', '20')], answer: 2, check: {kind: 'stepShapes', scene: 'tiny', n: 2, options: [2, 4, 8, 20]},
      hints: [t2('那是形状的个数。', 'That is the number of shapes.'), t2('那只是 A 的。', 'That is A alone.'), null, t2('20 是全部提取完的数目。', '20 is the total after everything.')],
      explain: t2('A 4 条、B 4 条，一共 8 条；计数表里 M1 组此时是 2 个形状、8 条。', 'A gives 4 and B gives 4: 8 records; the M1 group now shows 2 shapes and 8 records.'),
      try: {title: t2('一步一个形状，看计数表', 'Step one shape at a time and watch the counts'), scene: 'tiny', controls: ['step']}},
    {id: 'via', after: 'w06', short: t2('把 V 改到 M1', 'Move V to M1'),
      q: t2('在源例子里把 V 的层从 VIA 改成 M1。M1 组会有几条记录？', 'In the source example, change V\'s layer from VIA to M1. How many records will the M1 group have?'),
      options: [t2('12 条', '12'), t2('16 条', '16'), t2('13 条', '13'), t2('20 条', '20')], answer: 1, check: {kind: 'layerGroup', scene: 'tiny', shape: 'V', to: 'M1', group: 'M1', options: [12, 16, 13, 20]},
      hints: [t2('12 是改之前。', '12 is before the change.'), null, t2('一个形状带着 4 条记录一起走。', 'A shape takes all 4 of its records with it.'), t2('20 是全部记录：其他层还有 C。', '20 is every record: C is still on M2.')],
      explain: t2('M1 原有 12 条，V 的 4 条加入：16 条；VIA 组变成 0 个形状。总数仍是 20。', 'M1 had 12; V\'s 4 join it: 16. The VIA group drops to 0 shapes. The total stays 20.'),
      try: {title: t2('切换 V 的层，看分组', 'Switch V\'s layer and watch the groups'), scene: 'tiny', controls: ['layer'], shape: 'V'}},
  ],
};

const L = {
  zh: {side: '边', rec: '记录', orient: '方向', ends: '端点', len: '长度', count: '记录数', unique: '几何去重（同层）', union: '并集外周长', persum: '周长和', touch: '贴在一起', apart: '分开 1', dx: '平移', reset: '复位', per: '周长', area: '面积', layer: '层', groups: '分组（层：形状 / 记录）', total: '总记录', polygon: 'L 形多边形', bbox: '外接矩形', edges: '边', correct: '正确实现', buggy: '有错实现（top 在 y0）', hv: 'H · V', diff: '逐条比较', wrongRecs: n => `${n} 条记录不对`, ok: '全部一致', k: '倍数 k', w: '宽', h: '高', visible: '可见', all: '全部', stepShape: '下一个形状', stepEdge: '下一条边', restart: '从头', done: '完成', shapes: '形状'},
  en: {side: 'side', rec: 'record', orient: 'orientation', ends: 'endpoints', len: 'length', count: 'records', unique: 'geometric dedup (same layer)', union: 'union outer perimeter', persum: 'perimeter sum', touch: 'touching', apart: 'gap of 1', dx: 'translate', reset: 'reset', per: 'perimeter', area: 'area', layer: 'layer', groups: 'groups (layer: shapes / records)', total: 'total records', polygon: 'L-shaped polygon', bbox: 'bounding box', edges: 'edges', correct: 'correct', buggy: 'buggy (top at y0)', hv: 'H · V', diff: 'record by record', wrongRecs: n => `${n} record${n === 1 ? '' : 's'} wrong`, ok: 'all match', k: 'factor k', w: 'width', h: 'height', visible: 'visible', all: 'all', stepShape: 'next shape', stepEdge: 'next edge', restart: 'restart', done: 'done', shapes: 'shapes'},
};

export function createTryMount(fixtures) {
  return function mountTry(el, spec, lang) {
    const l = L[lang];
    const base = fixtures[spec.scene];
    const st = {side: 'bottom', touch: true, dx: 0, dy: 0, layer: null, poly: 'poly', bug: false, k: 2, hidden: [], step: 0};
    if (spec.shape) st.layer = base.shapes.find(s => s.id === spec.shape)?.layer ?? null;
    let alive = true;
    const C = spec.controls;
    const BW = 340, BH = 230;
    const opts = {width: BW, height: BH, lang, compact: true, id: 'try-board'};
    function render() {
      if (!alive) return;
      let svg = '', rows = [];
      const row = (dt, dd, cls = '') => rows.push(`<div><dt>${E(dt)}</dt><dd class="${cls}">${dd}</dd></div>`);
      let ctl = '';
      if (C.includes('sides')) {
        const r = extract(sceneLayout(base));
        const rec = r.edges.find(e => e.side === st.side);
        svg = Board({scene: base, edges: r.edges, selEdge: rec.id, tags: [rec.id]}, opts);
        ctl = `<div class="try-tabs" role="group" aria-label="${l.side}">${['bottom', 'top', 'left', 'right'].map(s => `<button type="button" data-side="${s}" aria-pressed="${s === st.side}">${s}</button>`).join('')}</div>`;
        row(l.rec, E(rec.id)); row(l.orient, rec.orient, 'big'); row(l.ends, E(fmtRec(rec))); row(l.len, rec.length, 'big');
      }
      if (C.includes('touch')) {
        const sc = fixtures[st.touch ? 'shared' : 'apart'];
        const r = extract(sceneLayout(sc));
        svg = Board({scene: sc, edges: r.edges, tags: st.touch ? ['A:right', 'B:left'] : []}, opts);
        ctl = `<div class="try-tabs" role="group">${[['touch', true], ['apart', false]].map(([k, v]) => `<button type="button" data-touch="${v}" aria-pressed="${st.touch === v}">${l[k]}</button>`).join('')}</div>`;
        row(l.count, r.stats.edgeCount, 'big'); row(l.persum, r.stats.perimeterSum); row(l.unique, uniqueSegments(r.edges).length); row(l.union, unionPerimeter(sc.shapes, 'M1').perimeter);
      }
      if (C.includes('move')) {
        const moved = translate(base.shapes, st.dx, st.dy);
        const sc = {...base, shapes: moved};
        const r = extract(sceneLayout(sc));
        svg = Board({scene: sc, edges: r.edges, ghost: st.dx || st.dy ? base.shapes : []}, opts);
        ctl = `<div class="try-ctl">${l.dx} ${[['←', -1, 0], ['→', 1, 0], ['↑', 0, 1], ['↓', 0, -1]].map(([t, x, y]) => `<button type="button" class="btn small" data-mv="${x},${y}" aria-label="${l.dx} ${t}">${t}</button>`).join('')} <button type="button" class="btn small" data-a="reset">${l.reset}</button> <b>(${st.dx}, ${st.dy})</b></div>`;
        const s = moved[0];
        row('bottom', E(fmtRec(r.edges[0]))); row('left', E(fmtRec(r.edges[2]))); row(`${l.len}`, r.edges.map(e => e.length).join(', ')); row(l.per, perimeter(s), 'big');
      }
      if (C.includes('layer')) {
        const shapes = base.shapes.map(s => (s.id === spec.shape ? {...s, layer: st.layer} : s));
        const sc = {...base, shapes};
        const r = extract(sceneLayout(sc));
        svg = Board({scene: sc, edges: r.edges, selShape: spec.shape}, opts);
        const layers = [...new Set([...(base.layers ?? []), ...base.shapes.map(s => s.layer)])];
        ctl = `<div class="try-tabs" role="group" aria-label="${l.layer}">${layers.map(L => `<button type="button" data-layer="${E(L)}" aria-pressed="${L === st.layer}">${E(spec.shape)} → ${E(L)}</button>`).join('')}</div>`;
        row(l.total, r.stats.edgeCount, 'big');
        row(l.groups, E(layers.map(L => `${L}: ${r.stats.byLayer[L]?.shapes ?? 0} / ${r.stats.byLayer[L]?.edges ?? 0}`).join(' · ')));
      }
      if (C.includes('polygon')) {
        const v = base.polygon.vertices;
        const pe = polygonEdges(v);
        const bb = {id: 'L', layer: 'M1', x0: Math.min(...v.map(p => p[0])), y0: Math.min(...v.map(p => p[1])), x1: Math.max(...v.map(p => p[0])), y1: Math.max(...v.map(p => p[1]))};
        if (st.poly === 'poly') svg = Board({scene: base}, opts);
        else svg = Board({scene: {...base, polygon: null, shapes: [bb]}, edges: edgesOf(bb)}, opts);
        ctl = `<div class="try-tabs" role="group">${[['poly', l.polygon], ['bbox', l.bbox]].map(([k, t]) => `<button type="button" data-poly="${k}" aria-pressed="${st.poly === k}">${t}</button>`).join('')}</div>`;
        if (st.poly === 'poly') { row(l.edges, pe.length, 'big'); row(l.area, polygonArea(v)); } else { row(l.edges, 4, 'big'); row(l.area, area(bb), 'bad'); }
      }
      if (C.includes('bug')) {
        const r = extract(sceneLayout(base));
        const got = st.bug ? WRONG.topAtY0(base.shapes) : r.edges;
        const d = diffRecords(got, r.edges);
        svg = Board({scene: base, edges: got, student: st.bug, overlay: st.bug ? {edges: r.edges.filter(e => e.side === 'top')} : null}, opts);
        ctl = `<div class="try-tabs" role="group">${[[false, l.correct], [true, l.buggy]].map(([v, t]) => `<button type="button" data-bug="${v}" aria-pressed="${st.bug === v}">${t}</button>`).join('')}</div>`;
        row(l.count, got.length, 'big'); row(l.hv, `${got.filter(e => e.orient === 'H').length} · ${got.filter(e => e.orient === 'V').length}`);
        row(l.diff, d.ok ? l.ok : E(`${l.wrongRecs(d.problems.length)}: ${d.problems.slice(0, 3).map(p => p.key).join(', ')}…`), d.ok ? 'ok' : 'bad');
      }
      if (C.includes('scale')) {
        const shapes = scale(base.shapes, st.k);
        const sc = {...base, chip: {x0: base.chip.x0 * st.k, y0: base.chip.y0 * st.k, x1: base.chip.x1 * st.k, y1: base.chip.y1 * st.k}, shapes};
        const r = extract(sceneLayout(sc));
        const s = shapes.find(x => x.id === spec.shape);
        svg = Board({scene: sc, edges: r.edges, selShape: spec.shape}, opts);
        ctl = `<div class="try-tabs" role="group" aria-label="${l.k}">${[1, 2, 3].map(k => `<button type="button" data-kf="${k}" aria-pressed="${st.k === k}">k = ${k}</button>`).join('')}</div>`;
        row(`${spec.shape}: ${l.w} × ${l.h}`, `${width(s)} × ${height(s)}`); row(l.area, area(s), 'big'); row(l.count, r.stats.edgeCount);
      }
      if (C.includes('filter')) {
        const r = extract(sceneLayout(base));
        const v = filterView(r, st.hidden);
        svg = Board({scene: base, edges: r.edges, hidden: st.hidden}, opts);
        ctl = `<div class="try-ctl">${r.stats.layers.map(L => `<label><input type="checkbox" data-hide="${E(L)}"${st.hidden.includes(L) ? '' : ' checked'}> ${E(L)}</label>`).join(' ')}</div>`;
        row(l.visible, v.edges, 'big'); row(l.all, r.stats.edgeCount);
      }
      if (C.includes('step')) {
        const r = extract(sceneLayout(base));
        const p = partialAt(r, st.step);
        svg = Board({scene: base, edges: p.edges, pending: !p.complete, current: p.current, partial: p.complete ? null : {k: p.k, n: p.of}}, opts);
        ctl = `<div class="try-ctl"><button type="button" class="btn small" data-st="edge">${l.stepEdge}</button><button type="button" class="btn small" data-st="shape">${l.stepShape}</button><button type="button" class="btn small" data-st="restart">${l.restart}</button></div>`;
        row(l.count, p.counts.edges, 'big'); row('M1', `${p.counts.byLayer.M1?.shapes ?? 0} ${l.shapes} / ${p.counts.byLayer.M1?.edges ?? 0}`); row('', p.complete ? l.done : E(p.step.op === 'edge' ? p.step.edge : p.step.shape ?? p.step.op));
      }
      el.innerHTML = `${ctl}<div class="try-svg-wrap">${svg.replace('<svg ', '<svg class="try-svg" ')}</div><dl class="try-out" aria-live="polite">${rows.join('')}</dl>`;
    }
    const onClick = e => {
      const g = (sel, f) => { const b = e.target.closest(sel); if (b) { f(b); render(); return true; } return false; };
      if (g('[data-side]', b => { st.side = b.dataset.side; })) return;
      if (g('[data-touch]', b => { st.touch = b.dataset.touch === 'true'; })) return;
      if (g('[data-mv]', b => { const [x, y] = b.dataset.mv.split(',').map(Number); st.dx += x; st.dy += y; })) return;
      if (g('[data-a="reset"]', () => { st.dx = 0; st.dy = 0; })) return;
      if (g('[data-layer]', b => { st.layer = b.dataset.layer; })) return;
      if (g('[data-poly]', b => { st.poly = b.dataset.poly; })) return;
      if (g('[data-bug]', b => { st.bug = b.dataset.bug === 'true'; })) return;
      if (g('[data-kf]', b => { st.k = Number(b.dataset.kf); })) return;
      g('[data-st]', b => {
        const r = extract(sceneLayout(base));
        const n = r.trace.length - 1;
        if (b.dataset.st === 'restart') st.step = 0;
        else if (b.dataset.st === 'edge') { let k = st.step + 1; while (k < n && r.trace[k].op !== 'edge') k++; st.step = Math.min(n, k); }
        else { const k = r.trace.findIndex((x, i) => i > st.step && x.op === 'group'); st.step = k < 0 ? n : k; }
      });
    };
    const onChange = e => { if (e.target.dataset.hide) { const L = e.target.dataset.hide; st.hidden = e.target.checked ? st.hidden.filter(x => x !== L) : [...st.hidden, L]; render(); } };
    el.addEventListener('click', onClick); el.addEventListener('change', onChange);
    render();
    return {destroy() { alive = false; el.removeEventListener('click', onClick); el.removeEventListener('change', onChange); }, state: () => clone(st)};
  };
}

/** Recompute the answer of a checkpoint from the model (used by tests; never by the page to show answers early). */
export function checkAnswer(ck, fixtures) {
  const c = ck.check;
  const X = shapes => extract({units: 'DBU', shapes});
  const S = fixtures[c.scene];
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (c.kind === 'count') return c.options.indexOf(X(S.shapes).stats.edgeCount);
  if (c.kind === 'record') { const e = X(S.shapes).edges.find(x => x.id === c.edge); return c.options.findIndex(o => same(o, [e.orient, e.x0, e.y0, e.x1, e.y1])); }
  if (c.kind === 'movePer') return c.options.indexOf(X(translate(S.shapes, ...c.d)).stats.perimeters[c.shape]);
  if (c.kind === 'countPer') { const s = X(S.shapes).stats; return c.options.findIndex(o => same(o, [s.edgeCount, s.perimeterSum])); }
  if (c.kind === 'layerSwap') { const s = X(S.shapes.map(x => (x.id === c.shape ? {...x, layer: c.to} : x))).stats; return c.options.findIndex(o => same(o, [s.edgeCount, s.byLayer[c.to].edges])); }
  if (c.kind === 'layerGroup') return c.options.indexOf(X(S.shapes.map(x => (x.id === c.shape ? {...x, layer: c.to} : x))).stats.byLayer[c.group].edges);
  if (c.kind === 'polygon') return c.options.indexOf(polygonEdges(S.polygon.vertices).length);
  if (c.kind === 'swap') {
    const right = X(S.shapes).edges, wrong = WRONG.topAtY0(S.shapes);
    const countTestPasses = wrong.length === right.length && wrong.filter(e => e.orient === 'H').length === right.filter(e => e.orient === 'H').length;
    const reallyWrong = !diffRecords(wrong, right).ok;
    return c.options.indexOf(reallyWrong && countTestPasses ? 'no' : 'yes');
  }
  if (c.kind === 'scaleArea') return c.options.indexOf(X(scale(S.shapes, c.k)).stats.areas[c.shape]);
  if (c.kind === 'filter') { const r = X(S.shapes); const v = filterView(r, c.hide); return c.options.findIndex(o => same(o, [v.edges, r.stats.edgeCount])); }
  if (c.kind === 'stepShapes') { const r = X(S.shapes); const k = r.trace.filter(x => x.op === 'group')[c.n - 1]; return c.options.indexOf(k.counts.edges); }
  return -1;
}
