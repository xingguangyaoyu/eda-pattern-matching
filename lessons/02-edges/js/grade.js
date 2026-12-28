// Challenge definitions and grading. Grading recomputes everything with domain.js: typed records are parsed and
// compared by owner, side and endpoints; lab challenges read the actual lab state (not click counts or display text).
import {extract, sceneLayout, edgesOf, diffRecords, validateShapes, uniqueSegments, unionPerimeter, WRONG, ORIENT} from './domain.js';

/** kind: 'answer' (fields only) or 'state' (set up with "Start in the lab", graded from the lab state). */
export const CHALLENGES = [
  {id: 'c1', category: 'compute', difficulty: 1, kind: 'answer', fields: ['recs'], area: ['recs']},
  {id: 'c2', category: 'predict', difficulty: 1, kind: 'answer', fields: ['topOrient', 'topLen', 'leftLen', 'hCount'], radio: {topOrient: ['H', 'V']}},
  {id: 'c3', category: 'compute', difficulty: 1, kind: 'answer', fields: ['area', 'per', 'sum']},
  {id: 'c4', category: 'diagnose', difficulty: 2, kind: 'answer', fields: ['wrong', 'fix', 'caught'], radio: {wrong: ['bottom', 'top', 'left', 'right'], caught: ['yes', 'no']}},
  {id: 'c5', category: 'invariance', difficulty: 2, kind: 'state', fields: [], lab: {scene: 'A', select: 'A', lock: ['resize', 'layer', 'add', 'remove']}},
  {id: 'c6', category: 'explain', difficulty: 2, kind: 'answer', fields: ['total', 'onX2', 'unique', 'union']},
  {id: 'c7', category: 'repair', difficulty: 3, kind: 'state', fields: [], lab: {scene: 'play', select: 'C', lock: ['move', 'resize', 'add', 'remove']}},
  {id: 'c8', category: 'transfer', difficulty: 3, kind: 'answer', fields: ['total', 'h', 'm1', 'area', 'bad'], radio: {bad: ['X', 'Y', 'Z']}},
];

/** The three candidate shapes of c8 (one is malformed). */
export const C8_CANDIDATES = [
  {id: 'X', layer: 'M1', x0: 0, y0: 0, x1: 3, y1: 2},
  {id: 'Y', layer: 'M2', x0: 4, y0: 1, x1: 4, y1: 5},
  {id: 'Z', layer: 'VIA', x0: -2, y0: -3, x1: 1, y1: -1},
];
/** The buggy output shown in c4: shape B extracted by the top-at-y0 implementation. */
export const C4_BUGGY = shapes => WRONG.topAtY0(shapes.filter(s => s.id === 'B'));

export const parseNum = s => { const v = Number(String(s ?? '').trim()); return String(s ?? '').trim() !== '' && Number.isFinite(v) ? v : null; };
const SIDE_WORDS = {bottom: 'bottom', top: 'top', left: 'left', right: 'right', b: 'bottom', t: 'top', l: 'left', r: 'right', '底': 'bottom', '顶': 'top', '左': 'left', '右': 'right', '下': 'bottom', '上': 'top'};
/** "bottom 2 2 10 2" per line (also "底: (2,2)->(10,2)") -> [{side, x0, y0, x1, y1}]; {error} if a line is unreadable. */
export function parseRecords(s, {shape, layer}) {
  const out = [];
  const lines = String(s ?? '').split(/\n|；|;/).map(x => x.trim()).filter(Boolean);
  for (const ln of lines) {
    const w = ln.toLowerCase().match(/^[a-z]+|^[底顶左右上下]/u)?.[0];
    const side = SIDE_WORDS[w];
    const nums = ln.replace(/^[a-z]+|^[底顶左右上下]/iu, '').match(/-?\d+(\.\d+)?/g);
    if (!side || !nums || nums.length !== 4) return {error: ln};
    const [x0, y0, x1, y1] = nums.map(Number);
    out.push({shape, layer, side, orient: ORIENT[side], x0, y0, x1, y1});
  }
  return {records: out};
}

export function grade(id, {state = null, answers = {}, fixtures, ops = {}}) {
  const A = answers, checks = [];
  const add = (key, ok, got) => checks.push({key, ok: Boolean(ok), got});
  const X = sc => extract(sceneLayout(fixtures[sc]));
  if (id === 'c1') {
    const exp = edgesOf(fixtures.A.shapes[0]);
    const p = parseRecords(A.recs, {shape: 'A', layer: 'M1'});
    if (p.error) add('parse', false, p.error);
    else {
      const d = diffRecords(p.records, exp);
      add('count', p.records.length === 4, p.records.length);
      for (const side of ['bottom', 'top', 'left', 'right']) {
        const pr = d.problems.filter(q => q.key === `A:${side}`);
        add(side, pr.length === 0, pr.map(q => q.code).join(', ') || null);
      }
    }
  } else if (id === 'c2') {
    const D = edgesOf(fixtures.thin.shapes[0]);
    const top = D.find(e => e.side === 'top'), left = D.find(e => e.side === 'left');
    add('topOrient', A.topOrient === top.orient, A.topOrient);
    add('topLen', parseNum(A.topLen) === top.length, A.topLen);
    add('leftLen', parseNum(A.leftLen) === left.length, A.leftLen);
    add('hCount', parseNum(A.hCount) === D.filter(e => e.orient === 'H').length, A.hCount);
  } else if (id === 'c3') {
    const s = X('tiny').stats;
    const C = edgesOf(fixtures.tiny.shapes.find(x => x.id === 'C'));
    add('area', parseNum(A.area) === s.areas.C, A.area);
    add('per', parseNum(A.per) === s.perimeters.C, A.per);
    add('sum', parseNum(A.sum) === C.reduce((a, e) => a + e.length, 0), A.sum);
  } else if (id === 'c4') {
    const right = edgesOf(fixtures.tiny.shapes.find(x => x.id === 'B'));
    const bad = C4_BUGGY(fixtures.tiny.shapes);
    const d = diffRecords(bad, right);
    const wrongSide = d.problems.find(q => q.code === 'endpoints')?.key.split(':')[1];
    add('wrong', A.wrong === wrongSide, A.wrong);
    const fix = String(A.fix ?? '').match(/-?\d+/g)?.map(Number);
    const want = right.find(e => e.side === wrongSide);
    add('fix', fix && fix.length === 4 && fix[0] === want.x0 && fix[1] === want.y0 && fix[2] === want.x1 && fix[3] === want.y1, A.fix);
    const countOnly = bad.length === right.length && bad.filter(e => e.orient === 'H').length === right.filter(e => e.orient === 'H').length;
    add('caught', A.caught === (countOnly ? 'no' : 'yes'), A.caught);
  } else if (id === 'c5') {
    if (!state) { add('lab', false); return {pass: false, checks}; }
    const r = extract({units: 'DBU', shapes: state.shapes});
    const o = fixtures.A.shapes[0], s = state.shapes.find(x => x.id === 'A');
    add('valid', r.ok);
    add('one', state.shapes.length === 1 && Boolean(s), state.shapes.length);
    add('moved', s && (s.x0 !== o.x0 || s.y0 !== o.y0), s ? `${s.x0}, ${s.y0}` : null);
    add('size', s && s.x1 - s.x0 === o.x1 - o.x0 && s.y1 - s.y0 === o.y1 - o.y0, s ? `${s.x1 - s.x0} × ${s.y1 - s.y0}` : null);
    add('lengths', r.ok && r.edges.map(e => e.length).join() === edgesOf(o).map(e => e.length).join(), r.ok ? r.edges.map(e => e.length).join(', ') : null);
    add('done', state.step === null);
  } else if (id === 'c6') {
    const r = X('shared');
    add('total', parseNum(A.total) === r.stats.edgeCount, A.total);
    add('onX2', parseNum(A.onX2) === r.edges.filter(e => e.x0 === 2 && e.x1 === 2).length, A.onX2);
    add('unique', parseNum(A.unique) === uniqueSegments(r.edges).length, A.unique);
    add('union', parseNum(A.union) === unionPerimeter(fixtures.shared.shapes, 'M1').perimeter, A.union);
  } else if (id === 'c7') {
    if (!state) { add('lab', false); return {pass: false, checks}; }
    const r = extract({units: 'DBU', shapes: state.shapes});
    const o = fixtures.play.shapes;
    const sameGeo = state.shapes.length === o.length && o.every(s => { const t = state.shapes.find(x => x.id === s.id); return t && t.x0 === s.x0 && t.y0 === s.y0 && t.x1 === s.x1 && t.y1 === s.y1; });
    add('valid', r.ok);
    add('geometry', sameGeo);
    add('m1', r.ok && r.stats.byLayer.M1?.edges === 16, r.ok ? r.stats.byLayer.M1?.edges ?? 0 : null);
    add('total', r.ok && r.stats.edgeCount === 20, r.ok ? r.stats.edgeCount : null);
    add('done', state.step === null);
  } else if (id === 'c8') {
    const r = X('transfer');
    add('total', parseNum(A.total) === r.stats.edgeCount, A.total);
    add('h', parseNum(A.h) === r.stats.hCount, A.h);
    add('m1', parseNum(A.m1) === r.stats.byLayer.M1.edges, A.m1);
    add('area', parseNum(A.area) === r.stats.areaSum, A.area);
    const badId = C8_CANDIDATES.find(c => !validateShapes([c]).ok)?.id;
    add('bad', A.bad === badId, A.bad);
  }
  void ops;
  return {pass: checks.length > 0 && checks.every(c => c.ok), checks};
}
