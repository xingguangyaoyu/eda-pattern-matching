// Deterministic random-access timeline: stateAt(t) depends only on t, the fixtures, the script and the clock.
// No wall clock, no randomness, no accumulated history. Every record and count is recomputed by domain.js.
import {extract, sceneLayout, partialAt, clone, translate, scale, rotate90, uniqueSegments, WRONG} from './domain.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = v => { const p = clamp(v); return p * p * (3 - 2 * p); };

/** Index of the cue whose picture window contains t (windows are contiguous and half-open). */
export function cueIndexAt(t, clock) {
  const segs = clock.segments;
  for (let i = 0; i < segs.length; i++) if (t < segs[i].sceneEnd) return i;
  return segs.length - 1;
}

export function validateClock(clock, script, {allowProvisional = false} = {}) {
  if (!clock || !Array.isArray(clock.segments) || !clock.segments.length) throw new TypeError('clock.segments required');
  if (clock.provisional && !allowProvisional) throw new Error('final film cannot use a provisional clock');
  let prev = 0;
  clock.segments.forEach((s, i) => {
    if (s.id !== script.cues[i]?.id) throw new Error(`clock/script order mismatch at ${i}: ${s.id}`);
    if (!(s.start >= 0 && s.start <= s.end && s.end <= s.sceneEnd && s.sceneEnd <= clock.duration)) throw new Error(`bad times in ${s.id}`);
    if (Math.abs(s.start - prev) > 1e-9) throw new Error(`gap before ${s.id}`);
    if (s.lines.length !== script.cues[i].lines.length) throw new Error(`line count mismatch in ${s.id}`);
    for (const L of s.lines) if (!(L.start >= s.start - 1e-9 && L.end <= s.end + 1e-9 && L.start < L.end)) throw new Error(`bad line in ${s.id}`);
    prev = s.sceneEnd;
  });
  if (Math.abs(prev - clock.duration) > 1e-9) throw new Error('clock does not end at duration');
  return true;
}


/** Trace index reached at fraction p (0..1) of a scene's extraction (0 = validate only). */
function stepAt(FX, scene, p) {
  const r = extract(sceneLayout(FX[scene]));
  const n = r.trace.length - 1;
  return Math.min(n, Math.floor(clamp(p) * (n + 1)));
}
/** Trace index right after the `edge` step of record `id` in a scene. */
function stepOfEdge(FX, scene, id) { return extract(sceneLayout(FX[scene])).trace.findIndex(s => s.op === 'edge' && s.edge === id); }
const B = (scene, o = {}) => ({scene, ...o});
const SIDES4 = ['bottom', 'top', 'left', 'right'];

/** Build the cue-specific picture. `c` holds timing helpers for this cue. */
const CUES = {
  // ---------- concise ----------
  title() { return {board: B('tiny', {dim: true}), panel: {kind: 'title'}}; },
  problem(FX, c) { return {board: B('tiny', {selShape: c.li >= 1 ? 'A' : null}), panel: {kind: 'contract', reveal: c.li + 1}}; },
  terms(FX, c) { return {board: B('A', {step: c.li === 0 ? stepOfEdge(FX, 'A', 'A:bottom') : stepOfEdge(FX, 'A', 'A:bottom'), tags: ['A:bottom'], arrows: true}), panel: {kind: 'recordFields', step: c.li}, intermediate: true}; },
  sides(FX, c) {
    const k = c.li === 0 ? 0 : c.li === 1 ? 1 + Math.min(3, Math.floor(c.lp(1, 0, 0.9) * 4)) : 4;
    const ids = SIDES4.slice(0, Math.max(0, k)).map(x => `A:${x}`);
    return {board: B('A', {step: k === 0 ? 2 : stepOfEdge(FX, 'A', ids[ids.length - 1]), tags: ids, dims: 'A', arrows: true, inside: true}), panel: {kind: 'records', shape: 'A', upto: k, sum: c.li >= 2}, intermediate: k < 4};
  },
  code(FX, c) {
    const r = extract(sceneLayout(FX.A));
    const n = r.trace.length - 1;
    const k = c.li === 0 ? Math.round(c.lp(0, 0.1, 0.8) * 1) : c.li === 1 ? 2 + Math.floor(c.lp(1, 0.05, 0.85) * 5) : Math.min(n, 7 + Math.floor(c.lp(2, 0.1, 0.8) * 2));
    return {board: B('A', {step: Math.min(n, k), arrows: true}), panel: {kind: 'code', scene: 'A'}, intermediate: k < n};
  },
  table(FX, c) {
    const r = extract(sceneLayout(FX.tiny));
    const groups = r.trace.map((s, i) => (s.op === 'group' ? i : -1)).filter(i => i >= 0);
    const k = c.li === 0 ? 1 : c.li === 1 ? groups[Math.min(4, Math.floor(c.lp(1, 0.05, 0.9) * 5))] : r.trace.length - 1;
    return {board: B('tiny', {step: k}), panel: {kind: 'exec', scene: 'tiny'}, intermediate: k < r.trace.length - 1};
  },
  stats(FX, c) { return {board: B('tiny', {}), panel: {kind: 'layerStats', scene: 'tiny', reveal: c.li + 1}}; },
  proof(FX, c) { return {board: B('A', {tags: ['A:bottom', 'A:top', 'A:left', 'A:right'], inside: true, arrows: true}), panel: {kind: 'notes', set: 'proof', reveal: c.li + 1}}; },
  complexity(FX, c) { return {board: B('tiny', {}), panel: {kind: 'complexity', reveal: c.li + 1}}; },
  shared(FX, c) { return {board: B('shared', {inside: true, tags: c.li >= 1 ? ['A:right', 'B:left'] : [], union: c.li >= 2 ? 'M1' : null}), panel: {kind: 'counter', scene: 'shared', step: c.li}}; },
  layers(FX, c) { const swap = c.li >= 1 && c.lp(1, 0.2, 0.5) >= 0.5; return {board: B('stack', {layerSwap: swap ? {shape: 'Q', to: 'M1'} : null, tags: ['P:top', 'Q:top']}), panel: {kind: 'stack', swap, step: c.li}}; },
  invalid(FX, c) { return {board: B(c.li === 0 ? 'A' : 'neg', {}), panel: {kind: 'invalid', step: c.li}}; },
  polygon(FX, c) { return {board: B('lshape', {bbox: c.li >= 1}), panel: {kind: 'polygon', step: c.li}}; },
  takeaway(FX, c) { return {board: B('tiny', {selShape: 'A'}), panel: {kind: 'notes', set: 'summary', reveal: c.li + 1}}; },
  // ---------- advanced ----------
  order(FX, c) { return {board: B('A', {arrows: true, tags: c.li === 0 ? ['A:top', 'A:left'] : ['A:bottom', 'A:top', 'A:left', 'A:right'], inside: c.li > 0}), panel: {kind: 'order', step: c.li}}; },
  union(FX, c) { return {board: B('twins', {tags: ['A1:top', 'A2:top'], uniqueView: c.li >= 2}), panel: {kind: 'union', step: c.li}}; },
  formula(FX, c) { return {board: B('tiny', {wrong: c.li >= 1 ? 'topAtY0' : null}), panel: {kind: 'formula', step: c.li}}; },
  trunc(FX, c) { return {board: B('A', {dims: 'A'}), panel: {kind: 'trunc', step: c.li}}; },
  declared(FX, c) { return {board: B('empty', {}), panel: {kind: 'declared', step: c.li}}; },
  metamorphic(FX, c) {
    const tf = c.li === 0 ? {translate: [Math.round(c.lp(0, 0.1, 0.7) * 3), Math.round(c.lp(0, 0.1, 0.7) * 1)]} : c.li === 1 ? {scale: 2} : {rotate: true};
    return {board: B(c.li === 1 ? 'A' : 'tiny', {transform: tf, selShape: 'A', ghost: c.li === 0}), panel: {kind: 'meta', step: c.li, tf}, intermediate: c.li === 0 && c.raw(0) < 0.7};
  },
  filter(FX, c) { return {board: B('tiny', {hidden: ['M1']}), panel: {kind: 'filter', scene: 'tiny', hide: ['M1'], step: c.li}}; },
  limits(FX, c) { return {board: B('thin', {dims: 'D'}), panel: {kind: 'notes', set: 'limits', reveal: c.li + 1}}; },
  // ---------- popular-science film (cut to music) ----------
  layout_story(FX, c) { return {board: B('tiny', {edgesOff: true, labels: c.li >= 1}), panel: {kind: 'story', set: 'layout', reveal: c.li + 1}}; },
  layers_story(FX, c) { return {board: B('tiny', {edgesOff: true, hidden: c.raw(0) < 0.33 ? ['M2', 'VIA'] : c.raw(0) < 0.66 ? ['VIA'] : []}), panel: {kind: 'story', set: 'layers', reveal: 1}, intermediate: c.raw(0) < 0.66}; },
  edges_story(FX, c) { return {board: B('tiny', {edgesOff: c.li === 0, fill: c.li === 0}), panel: {kind: 'story', set: 'edges', reveal: c.li + 1}}; },
  title_story(FX, c) {
    const hits = c.hits.filter(h => h >= c.seg.start - 0.05 && h <= (c.sections.lock ?? c.seg.start + 2) + 0.05);
    const shown = hits.filter(h => h <= c.T).length;
    return {board: B('A', {dim: true}), panel: {kind: 'title', shown: c.T >= (c.sections.lock ?? c.seg.start) + 0.8 ? 99 : shown}};
  },
  sides_story(FX, c) {
    const k = c.li === 0 ? (c.lp(0, 0.1, 0.6) < 0.5 ? 1 : 2) : (c.lp(1, 0.1, 0.6) < 0.5 ? 3 : 4);
    const ids = SIDES4.slice(0, k).map(x => `A:${x}`);
    return {board: B('A', {step: stepOfEdge(FX, 'A', ids[ids.length - 1]), tags: ids, inside: true, arrows: true}), panel: {kind: 'story', set: 'sides', reveal: c.li + 1}, intermediate: k < 4};
  },
  record_story(FX, c) { return {board: B('A', {selEdge: 'A:top', tags: ['A:top'], arrows: true}), panel: {kind: 'records', shape: 'A', upto: 4, story: true}}; },
  build_story(FX, c) {
    const p = (c.li + c.raw(c.li)) / 3;
    const k = stepAt(FX, 'tiny', clamp(p * 1.05));
    const r = extract(sceneLayout(FX.tiny));
    return {board: B('tiny', {step: k}), panel: {kind: 'story', set: 'build', reveal: c.li + 1}, intermediate: k < r.trace.length - 1};
  },
  count_story(FX, c) { return {board: B('tiny', {}), panel: {kind: 'layerStats', scene: 'tiny', reveal: 1, story: true}}; },
  shared_story(FX, c) { return {board: B('shared', {inside: true, tags: c.li >= 1 ? ['A:right', 'B:left'] : [], edgesOff: c.li === 0}), panel: {kind: 'story', set: 'shared', reveal: c.li + 1}}; },
  stack_story(FX, c) { return {board: B('stack', {tags: c.li >= 1 ? ['P:top', 'Q:top'] : []}), panel: {kind: 'story', set: 'stack', reveal: c.li + 1}}; },
  area_story(FX, c) { return {board: B('A', {dims: 'A'}), panel: {kind: 'story', set: 'area', reveal: 1}}; },
  polygon_story(FX, c) { return {board: B('lshape', {bbox: c.li >= 2}), panel: {kind: 'story', set: 'polygon', reveal: c.li + 1}}; },
  move_story(FX, c) { const d = Math.round(c.lp(0, 0.1, 0.8) * 3); return {board: B('A', {transform: {translate: [d, Math.round(d / 3)]}, ghost: true, tags: c.li >= 1 ? ['A:bottom', 'A:left'] : []}), panel: {kind: 'story', set: 'move', reveal: c.li + 1}, intermediate: c.li === 0 && c.raw(0) < 0.8}; },
  next_story(FX, c) { return {board: B('tiny', {tags: c.li >= 1 && c.li <= 3 ? ['A:right', 'B:left'] : [], selShape: c.li >= 4 ? 'A' : null}), panel: {kind: 'story', set: 'next', reveal: c.li + 1}}; },
  end_story(FX, c) { return {board: B('A', {dim: true}), panel: {kind: 'end', credit: c.li >= 1}}; },
  // Lab walkthrough: recorded screenshots of the real page (scripts/record-walk.mjs), a cursor that travels between
  // the recorded pointer positions, and a click ring. Still a pure function of t and the recorded data.
  walk(FX, c) {
    const shots = c.walk?.shots?.[c.cue.id] ?? [];
    const u = clamp((c.T - c.seg.start) / Math.max(0.001, c.seg.sceneEnd - c.seg.start));
    let k = 0;
    shots.forEach((s, i) => { if (s.at <= u) k = i; });
    const cur = shots[k] ?? null, prev = shots[k - 1] ?? cur;
    const since = cur ? (c.T - (c.seg.start + cur.at * (c.seg.sceneEnd - c.seg.start))) : 0;
    const move = ease(since / 0.45);
    const cursor = cur && prev ? [prev.cursor[0] + (cur.cursor[0] - prev.cursor[0]) * move, prev.cursor[1] + (cur.cursor[1] - prev.cursor[1]) * move].map(v => +v.toFixed(2)) : null;
    const full = [0, 0, c.walk?.viewport?.w ?? 1440, c.walk?.viewport?.h ?? 810];
    const f0 = prev?.focus ?? full, f1 = cur?.focus ?? full;
    const focus = f0.map((v, i) => +(v + (f1[i] - v) * move).toFixed(2));
    const shown = cur && since < 0.45 && prev !== cur ? prev : cur;
    const click = cur?.click && since >= 0.45 && since < 0.95 ? +((since - 0.45) / 0.5).toFixed(3) : null;
    return {board: null, panel: {kind: 'walk', step: c.cue.id, n: shots.length}, walk: shown ? {img: shown.img, cursor, click, focus, viewport: c.walk.viewport} : null};
  },
};

/**
 * stateAt(t, fixtures, script, clock): the complete semantic state at time t.
 */
export function stateAt(time, fixtures, script, clock, {walk = null} = {}) {
  if (!Number.isFinite(time)) throw new TypeError('A finite time is required.');
  const t = clamp(time, 0, clock.duration);
  const i = cueIndexAt(t, clock);
  const seg = clock.segments[i], cue = script.cues[i];
  if (!cue || cue.id !== seg.id) throw new Error(`Missing script cue for ${seg.id}`);
  const L = seg.lines;
  let li = 0;
  for (let k = 0; k < L.length; k++) if (L[k].start <= t) li = k;
  const raw = k => (k < li ? 1 : k > li ? 0 : clamp((t - L[k].start) / (L[k].end - L[k].start)));
  const lp = (k, a = 0, b = 1) => ease((raw(k) - a) / (b - a));
  const scene = cue.scene ?? cue.id;
  const build = CUES[scene];
  if (!build) throw new Error(`No picture for scene ${scene} (cue ${cue.id})`);
  const since = (a, d = 1) => ease((t - a) / d);
  const pic = build(fixtures, {li, raw, lp, T: t, seg, since, hits: clock.track?.hits ?? [], sections: clock.track?.sections ?? {}, cue, walk});
  const line = cue.lines[li];
  const captionOn = t >= L[li].start && t < L[li].end && Boolean(line.zh || line.en);
  const board = pic.board ? resolveBoard(fixtures, pic.board) : null;
  return {
    time: t, duration: clock.duration, cueIndex: i, cueId: cue.id, chapter: cue.chapter, layout: cue.layout,
    lineIndex: li, lineProgress: raw(li), cueProgress: clamp((t - seg.start) / (seg.sceneEnd - seg.start)),
    caption: captionOn ? {zh: cue.lines[li].zh, en: cue.lines[li].en, id: `${cue.id}-${li + 1}`} : null,
    intermediate: Boolean(pic.intermediate),
    board, panel: pic.panel, report: board?.info ?? null, walk: pic.walk ?? null,
  };
}

/**
 * resolveBoard(fixtures, request) -> {view (for Board), info (computed numbers for the panel), handoff data}.
 * Everything is recomputed here from the scene layout; nothing is stored in the films.
 */
export function resolveBoard(FX, req) {
  const base = FX[req.scene];
  if (!base) throw new Error(`unknown scene ${req.scene}`);
  const scene = clone(base);
  let chip = scene.chip;
  if (req.layerSwap) scene.shapes = scene.shapes.map(s => (s.id === req.layerSwap.shape ? {...s, layer: req.layerSwap.to} : s));
  const before = clone(scene.shapes);
  if (req.transform?.translate) scene.shapes = translate(scene.shapes, ...req.transform.translate);
  if (req.transform?.scale) { const k = req.transform.scale; scene.shapes = scale(scene.shapes, k); chip = {x0: chip.x0 * k, y0: chip.y0 * k, x1: chip.x1 * k, y1: chip.y1 * k}; }
  if (req.transform?.rotate) { scene.shapes = rotate90(scene.shapes); chip = {x0: -chip.y1, y0: chip.x0, x1: -chip.y0, y1: chip.x1}; }
  scene.chip = chip;
  const layout = sceneLayout(scene);
  const result = extract(layout);
  const n = Math.max(0, result.trace.length - 1);
  const k = typeof req.step === 'number' ? Math.max(0, Math.min(n, req.step)) : n;
  const part = result.ok && !scene.polygon ? partialAt(result, k) : null;
  const wrongEdges = req.wrong ? WRONG[req.wrong](scene.shapes) : null;
  const edges = req.edgesOff ? [] : wrongEdges ?? part?.edges ?? [];
  const view = {
    scene, edges, pending: Boolean(part && !part.complete), current: part && !part.complete ? part.current : null,
    selShape: req.selShape ?? null, selEdge: req.selEdge ?? null, tags: req.tags ?? [], hidden: req.hidden ?? [], dims: req.dims ?? null, arrows: Boolean(req.arrows), inside: Boolean(req.inside),
    fill: req.fill !== false, labels: req.labels !== false, bbox: Boolean(req.bbox), union: req.union ? {layer: req.union} : null,
    uniqueView: req.uniqueView && result.ok ? uniqueSegments(result.edges) : null, ghost: req.ghost ? before : [],
    student: Boolean(wrongEdges), overlay: wrongEdges ? {edges: result.edges.filter(e => e.side === 'top')} : null,
    partial: part && !part.complete ? {k: part.k, n: part.of} : null,
  };
  const info = {scene: req.scene, layout, ok: result.ok, edges: result.edges, stats: result.stats, trace: result.trace, k, n, partial: Boolean(part && !part.complete), step: part?.step ?? null, counts: part?.counts ?? null,
    emitted: part?.edges ?? [], wrongEdges, transformed: Boolean(req.transform), polygon: scene.polygon ?? null};
  return {...view, info, request: clone(req)};
}

/** What "Try this frame" hands to the lab: the actual layout, extraction step, selection and filter on screen. */
export function labHandoff(state) {
  const b = state.board;
  if (!b || !b.info?.ok || state.layout === 'title' || b.info.polygon || b.info.wrongEdges) return null;
  return {
    scene: b.info.scene, layout: clone(b.info.layout), step: b.info.partial ? b.info.k : null,
    selShape: b.selShape ?? null, selEdge: b.selEdge ?? null, hidden: clone(b.hidden ?? []),
    cueId: state.cueId, time: state.time, intermediate: state.intermediate,
  };
}

/** Frame index <-> time mapping used by both the renderer and the web player. */
export const frameTime = (frame, fps) => frame / fps;
export const frameAt = (seconds, fps) => Math.floor(seconds * fps + 1e-6);
