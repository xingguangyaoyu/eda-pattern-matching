// Pattern Matching Lesson 02 domain model: axis-aligned rectangles on named layers -> four attributed boundary-edge
// records per rectangle, plus shape / layer / geometry statistics, a step trace for the film / lab / Try-it panel,
// and clearly labelled comparison views (unique segments, same-layer union perimeter, source helpers).
// Pure functions only (no DOM): shared by the page, the lab, the film timeline, the slides and the tests.
//
// Contract (docs/model-spec.md):
//   input  layout {units: 'DBU', chip?: {x0, y0, x1, y1} (a view, never used to move or clip shapes),
//                  layers?: [declared layer names] (a palette; observed layers are counted from the shapes),
//                  shapes: [{id, layer, x0, y0, x1, y1}]}
//          World coordinates, +Y upwards, integer database units (DBU); x0 < x1 and y0 < y1; ids unique and nonempty;
//          layer a nonempty string. Negative coordinates are allowed.
//   output {ok, errors[], warnings[], edges: [record], byShape: {id: [edge ids]}, stats, trace[]}
//          record = {id: 'shape:side', shape, layer, side: bottom|top|left|right, orient: H|V, x0, y0, x1, y1, length}
//          emitted per shape in the order bottom, top, left, right (the source course's order). Endpoints are canonical:
//          H records left -> right, V records bottom -> top. This is NOT a counter-clockwise boundary walk and carries no
//          outward normal. Records are never merged: shared or coincident sides keep one record per owner.

export const SIDES = ['bottom', 'top', 'left', 'right'];
export const ORIENT = {bottom: 'H', top: 'H', left: 'V', right: 'V'};
export const clone = v => JSON.parse(JSON.stringify(v));
export const fmt = (v, d = 3) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (Number.isInteger(v)) return String(v);
  return String(+v.toFixed(d));
};
const isInt = v => typeof v === 'number' && Number.isInteger(v);
export const fmtPt = (x, y) => `(${x}, ${y})`;
export const fmtRec = r => `${fmtPt(r.x0, r.y0)} → ${fmtPt(r.x1, r.y1)}`;
export const fmtRect = s => `[${s.x0}, ${s.y0}, ${s.x1}, ${s.y1}]`;

export const width = s => s.x1 - s.x0;
export const height = s => s.y1 - s.y0;
export const area = s => width(s) * height(s);
export const perimeter = s => 2 * (width(s) + height(s));

/** Validate a list of rectangles; never throws. Errors are codes the UI translates (docs/model-spec.md). */
export function validateShapes(shapes) {
  const errors = [];
  const err = (code, detail = {}) => errors.push({code, ...detail});
  if (!Array.isArray(shapes)) return {ok: false, errors: [{code: 'shapes-not-list'}]};
  const seen = new Map();
  shapes.forEach((s, i) => {
    if (!s || typeof s !== 'object' || Array.isArray(s)) { err('not-a-shape', {index: i}); return; }
    const id = s.id;
    const sid = typeof id === 'string' && id.trim() ? id : null;
    if (!sid) err('id', {index: i});
    else if (seen.has(sid)) err('dup-id', {index: i, shape: sid, first: seen.get(sid)});
    else seen.set(sid, i);
    if (typeof s.layer !== 'string' || !s.layer.trim()) err('layer', {index: i, shape: sid});
    let coordsOk = true;
    for (const k of ['x0', 'y0', 'x1', 'y1']) {
      const v = s[k];
      if (v === undefined || v === null) { err('missing', {index: i, shape: sid, field: k}); coordsOk = false; }
      else if (typeof v !== 'number' || !Number.isFinite(v)) { err('not-finite', {index: i, shape: sid, field: k, value: String(v)}); coordsOk = false; }
      else if (!isInt(v)) { err('not-integer', {index: i, shape: sid, field: k, value: v}); coordsOk = false; }
    }
    if (!coordsOk) return;
    if (s.x0 === s.x1) err('zero-width', {index: i, shape: sid});
    else if (s.x0 > s.x1) err('reversed-x', {index: i, shape: sid});
    if (s.y0 === s.y1) err('zero-height', {index: i, shape: sid});
    else if (s.y0 > s.y1) err('reversed-y', {index: i, shape: sid});
  });
  return {ok: errors.length === 0, errors};
}

/** Validate a whole layout (shapes plus optional chip view and declared palette). Warnings never block extraction. */
export function validateLayout(layout) {
  if (!layout || typeof layout !== 'object' || Array.isArray(layout)) return {ok: false, errors: [{code: 'not-a-layout'}], warnings: []};
  const v = validateShapes(layout.shapes);
  const warnings = [];
  const c = layout.chip;
  if (v.ok && c && [c.x0, c.y0, c.x1, c.y1].every(isInt)) {
    for (const s of layout.shapes) if (s.x0 < c.x0 || s.y0 < c.y0 || s.x1 > c.x1 || s.y1 > c.y1) warnings.push({code: 'outside-view', shape: s.id});
  }
  if (v.ok && Array.isArray(layout.layers)) {
    for (const s of layout.shapes) if (!layout.layers.includes(s.layer)) warnings.push({code: 'undeclared-layer', shape: s.id, layer: s.layer});
  }
  return {ok: v.ok, errors: v.errors, warnings};
}

/** The four attributed edge records of ONE valid rectangle, in the source order bottom, top, left, right. */
export function edgesOf(s) {
  const {x0, y0, x1, y1} = s;
  const rec = (side, a, b, c, d) => ({id: `${s.id}:${side}`, shape: s.id, layer: s.layer, side, orient: ORIENT[side], x0: a, y0: b, x1: c, y1: d, length: Math.abs(c - a) + Math.abs(d - b)});
  return [rec('bottom', x0, y0, x1, y0), rec('top', x0, y1, x1, y1), rec('left', x0, y0, x0, y1), rec('right', x1, y0, x1, y1)];
}

const emptyLayer = () => ({shapes: 0, edges: 0, h: 0, v: 0, areaSum: 0, perimeterSum: 0});

/**
 * extract(layout, {trace}) -> the full result used everywhere (lab, film, panel, grading).
 * Pseudocode lines (site/js/pseudo.js): 1 validate · 2 init · 3 for shape · 4 w, h, area · 5 bottom · 6 top · 7 left ·
 * 8 right · 9 group/update · 10 derive and return.
 */
export function extract(layout, {trace = true} = {}) {
  const v = validateLayout(layout);
  const base = {ok: v.ok, errors: v.errors, warnings: v.warnings ?? []};
  if (!v.ok) return {...base, edges: null, byShape: null, stats: null, trace: []};
  const shapes = layout.shapes;
  const steps = [];
  const edges = [], byShape = {}, byLayer = {};
  let h = 0, vv = 0;
  const snap = () => ({edges: edges.length, h, v: vv, byLayer: clone(byLayer)});
  const T = (op, line, extra = {}) => { if (trace) steps.push({op, line, ...extra, counts: snap()}); };
  T('validate', 1, {n: shapes.length});
  T('init', 2);
  shapes.forEach((s, si) => {
    T('shape', 4, {shape: s.id, si, w: width(s), h: height(s), area: area(s)});
    const recs = edgesOf(s);
    recs.forEach((r, k) => {
      edges.push(r);
      if (r.orient === 'H') h++; else vv++;
      T('edge', 5 + k, {shape: s.id, si, edge: r.id, rec: clone(r)});
    });
    byShape[s.id] = recs.map(r => r.id);
    const L = byLayer[s.layer] ?? (byLayer[s.layer] = emptyLayer());
    L.shapes += 1; L.edges += 4; L.h += 2; L.v += 2; L.areaSum += area(s); L.perimeterSum += perimeter(s);
    T('group', 9, {shape: s.id, si, layer: s.layer});
  });
  const stats = statsFrom(shapes, edges, layout.layers);
  T('done', 10, {edgeCount: edges.length});
  return {...base, edges, byShape, stats, trace: steps};
}

/** Statistics derived from validated shapes and the actual records (never from 4 * n). */
export function statsFrom(shapes, edges, declared = null) {
  const layers = [...new Set(shapes.map(s => s.layer))].sort();
  const byLayer = {};
  for (const L of layers) byLayer[L] = emptyLayer();
  for (const s of shapes) { const L = byLayer[s.layer]; L.shapes++; L.areaSum += area(s); L.perimeterSum += perimeter(s); }
  for (const e of edges) { const L = byLayer[e.layer] ?? (byLayer[e.layer] = emptyLayer()); L.edges++; if (e.orient === 'H') L.h++; else L.v++; }
  const per = f => Object.fromEntries(shapes.map(s => [s.id, f(s)]));
  return {
    shapeCount: shapes.length, layerCount: layers.length, layers, declaredLayers: Array.isArray(declared) ? [...declared] : null,
    edgeCount: edges.length, hCount: edges.filter(e => e.orient === 'H').length, vCount: edges.filter(e => e.orient === 'V').length,
    byLayer, widths: per(width), heights: per(height), areas: per(area), perimeters: per(perimeter),
    areaSum: shapes.reduce((a, s) => a + area(s), 0), perimeterSum: shapes.reduce((a, s) => a + perimeter(s), 0),
    edgeLengthSum: edges.reduce((a, e) => a + e.length, 0),
  };
}

/** The extraction state after trace step k (inclusive). Kept partial; never silently completed. */
export function partialAt(result, k) {
  if (!result?.ok) return null;
  const tr = result.trace;
  const n = Math.max(0, Math.min(tr.length - 1, k));
  const st = tr[n];
  const emitted = result.edges.slice(0, st.counts.edges);
  const cur = st.op === 'edge' ? st.edge : null;
  const curShape = st.shape ?? null;
  return {k: n, of: tr.length - 1, step: st, edges: emitted, current: cur, shape: curShape, counts: st.counts, complete: n >= tr.length - 1};
}

/** Trace index at which shape #si has just been fully grouped (or -1). Useful for "one shape" stepping. */
export function stepAfterShape(result, si) {
  return result.trace.findIndex(s => s.op === 'group' && s.si === si);
}

/** Records grouped by layer: {layer: {shapes, edges, h, v}} from the records themselves. */
export function groupByLayer(edges) {
  const out = {};
  for (const e of edges) {
    const L = out[e.layer] ?? (out[e.layer] = {shapes: new Set(), edges: 0, h: 0, v: 0});
    L.shapes.add(e.shape); L.edges++; if (e.orient === 'H') L.h++; else L.v++;
  }
  for (const L of Object.values(out)) L.shapes = L.shapes.size;
  return out;
}

/** Visible counts under a layer filter, reported next to (never instead of) the full-layout counts. */
export function filterView(result, hidden = []) {
  const hid = new Set(hidden);
  const edges = (result.edges ?? []).filter(e => !hid.has(e.layer));
  const shapes = new Set(edges.map(e => e.shape));
  return {edges: edges.length, shapes: shapes.size, h: edges.filter(e => e.orient === 'H').length, v: edges.filter(e => e.orient === 'V').length, hiddenEdges: (result.edges?.length ?? 0) - edges.length};
}

// ---------- labelled comparison views: NOT the lesson's output and never graded as it ----------

/** Unique geometric segments: identical endpoints collapse. byLayer=true keeps layers apart. Loses provenance. */
export function uniqueSegments(edges, {byLayer = true} = {}) {
  const m = new Map();
  for (const e of edges) {
    const k = `${byLayer ? e.layer + '|' : ''}${e.x0},${e.y0},${e.x1},${e.y1}`;
    if (!m.has(k)) m.set(k, {key: k, x0: e.x0, y0: e.y0, x1: e.x1, y1: e.y1, layer: byLayer ? e.layer : null, owners: []});
    m.get(k).owners.push(e.id);
  }
  return [...m.values()];
}

/**
 * Perimeter of the planar union of the rectangles of ONE layer (a different question from the record list).
 * Exact for integer coordinates: counts unit boundary segments of the covered unit squares. O(covered area).
 */
export function unionPerimeter(shapes, layer = null) {
  const cells = new Set();
  for (const s of shapes) if (layer === null || s.layer === layer) for (let x = s.x0; x < s.x1; x++) for (let y = s.y0; y < s.y1; y++) cells.add(`${x},${y}`);
  let p = 0;
  for (const k of cells) {
    const [x, y] = k.split(',').map(Number);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!cells.has(`${x + dx},${y + dy}`)) p++;
  }
  return {perimeter: p, area: cells.size};
}

/** A rectilinear polygon's boundary edges (consecutive vertices). Only for the scope counterexample (L shape). */
export function polygonEdges(vertices) {
  const out = [];
  for (let i = 0; i < vertices.length; i++) {
    const [ax, ay] = vertices[i], [bx, by] = vertices[(i + 1) % vertices.length];
    out.push({x0: ax, y0: ay, x1: bx, y1: by, orient: ay === by ? 'H' : ax === bx ? 'V' : '?', length: Math.abs(bx - ax) + Math.abs(by - ay)});
  }
  return out;
}
export function polygonArea(vertices) {
  let a = 0;
  for (let i = 0; i < vertices.length; i++) { const [x0, y0] = vertices[i], [x1, y1] = vertices[(i + 1) % vertices.length]; a += x0 * y1 - x1 * y0; }
  return Math.abs(a) / 2;
}

// ---------- metamorphic transforms (tests, advanced film, Try-it panel) ----------

export const translate = (shapes, dx, dy) => shapes.map(s => ({...s, x0: s.x0 + dx, x1: s.x1 + dx, y0: s.y0 + dy, y1: s.y1 + dy}));
export const scale = (shapes, k) => shapes.map(s => ({...s, x0: s.x0 * k, x1: s.x1 * k, y0: s.y0 * k, y1: s.y1 * k}));
/** Rotate 90 degrees counter-clockwise about the origin: (x, y) -> (-y, x). bottom->right, top->left, left->bottom, right->top. */
export const rotate90 = shapes => shapes.map(s => ({...s, x0: -s.y1, x1: -s.y0, y0: s.x0, y1: s.x1}));
export const ROT_SIDE = {bottom: 'right', top: 'left', left: 'bottom', right: 'top'};

// ---------- checking a learner's returned records (Python practice, challenges) ----------

const REC_KEYS = ['id', 'shape', 'layer', 'side', 'orient', 'x0', 'y0', 'x1', 'y1', 'length'];
/**
 * Compare returned records with the expected ones, by owner and side (order-free). Never trusts a reported count or
 * a success flag. Reports missing / extra / duplicate records, wrong endpoints (with a reversed-endpoint note), wrong
 * layer / orientation / length, zero-length records and malformed rows.
 */
export function diffRecords(got, expected, {allowReversed = false} = {}) {
  const problems = [];
  if (!Array.isArray(got)) return {ok: false, problems: [{code: 'not-a-list'}], matched: 0};
  const exp = new Map(expected.map(e => [`${e.shape}:${e.side}`, e]));
  const seen = new Map();
  let matched = 0;
  got.forEach((r, i) => {
    if (!r || typeof r !== 'object') { problems.push({code: 'malformed', at: i}); return; }
    const key = `${r.shape}:${r.side}`;
    const nums = ['x0', 'y0', 'x1', 'y1'].every(k => isInt(r[k]));
    if (!nums) { problems.push({code: 'malformed', at: i, key}); return; }
    if (r.x0 === r.x1 && r.y0 === r.y1) problems.push({code: 'zero-length', at: i, key});
    if (seen.has(key)) { problems.push({code: 'duplicate', at: i, key}); return; }
    seen.set(key, i);
    const e = exp.get(key);
    if (!e) { problems.push({code: 'extra', at: i, key}); return; }
    let ok = true;
    const same = r.x0 === e.x0 && r.y0 === e.y0 && r.x1 === e.x1 && r.y1 === e.y1;
    const rev = r.x0 === e.x1 && r.y0 === e.y1 && r.x1 === e.x0 && r.y1 === e.y0;
    if (!same && !(allowReversed && rev)) { problems.push({code: rev ? 'reversed' : 'endpoints', at: i, key, got: [r.x0, r.y0, r.x1, r.y1], want: [e.x0, e.y0, e.x1, e.y1]}); ok = false; }
    if (r.layer !== e.layer) { problems.push({code: 'layer', at: i, key, got: r.layer, want: e.layer}); ok = false; }
    if (r.orient !== e.orient) { problems.push({code: 'orient', at: i, key, got: r.orient, want: e.orient}); ok = false; }
    if (r.length !== undefined && r.length !== e.length) { problems.push({code: 'length', at: i, key, got: r.length, want: e.length}); ok = false; }
    if (r.id !== undefined && r.id !== e.id) { problems.push({code: 'id', at: i, key, got: r.id, want: e.id}); ok = false; }
    if (ok) matched++;
  });
  for (const k of exp.keys()) if (!seen.has(k)) problems.push({code: 'missing', key: k});
  return {ok: problems.length === 0, problems, matched, expected: expected.length, got: got.length};
}
export {REC_KEYS};

// ---------- upstream compatibility views (reported separately, never used for grading) ----------
// Written independently from the audited behaviour (docs/source-audit.md); they are not the original code.

/** Source browser geometryStats: counts only; edgeCount = shapes.length * 4 (no records are built). */
export function legacyBrowserStats(shapes) {
  const layers = [...new Set(shapes.map(s => s.layer))].sort();
  return {shapeCount: shapes.length, layerCount: layers.length, layers, edgeCount: shapes.length * 4, m1ShapeCount: shapes.filter(s => s.layer === 'M1').length};
}
/** Source Python width/height: int(x1 - x0), i.e. truncation toward zero, and no validation. */
export const legacyPythonWidth = s => Math.trunc(s.x1 - s.x0);
export const legacyPythonHeight = s => Math.trunc(s.y1 - s.y0);

// ---------- fixtures ----------

/** Prepare the fixture file: every scene keeps its declared layout. */
export function prepareFixtures(raw) {
  const out = {};
  for (const [id, s] of Object.entries(raw.scenes)) out[id] = {...clone(s), id};
  out._source = clone(raw.source ?? null);
  out._layers = clone(raw.layerColors ?? {});
  out._malformed = clone(raw.malformed ?? []);
  return out;
}
/** The layout object of a scene, ready for extract(). */
export const sceneLayout = (s, over = {}) => ({units: 'DBU', chip: s.chip, layers: s.layers, shapes: s.shapes, ...over});

// ---------- wrong implementations used as counterexamples (films, Try-it, tests). Never used to grade. ----------
export const WRONG = {
  /** top written at y0: same count (4n), same H/V split, wrong geometry. */
  topAtY0: shapes => shapes.flatMap(s => edgesOf(s).map(e => (e.side === 'top' ? {...e, y0: s.y0, y1: s.y0} : e))),
  /** geometry-only dedup: shared sides collapse and lose an owner. */
  dedup: shapes => { const seen = new Set(); return shapes.flatMap(edgesOf).filter(e => { const k = `${e.layer}|${e.x0},${e.y0},${e.x1},${e.y1}`; if (seen.has(k)) return false; seen.add(k); return true; }); },
  /** layers merged: equal coordinates on different layers collapse. */
  mergeLayers: shapes => { const seen = new Set(); return shapes.flatMap(edgesOf).filter(e => { const k = `${e.x0},${e.y0},${e.x1},${e.y1}`; if (seen.has(k)) return false; seen.add(k); return true; }); },
};
