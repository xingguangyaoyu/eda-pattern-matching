import {createPythonLab} from '../python-lab/python-lab.js';
// Page bootstrap: language, sections, live lesson figures and tables, lab, film player, challenges, quiz, slides,
// Python practice with a result picture. Every number on the page is computed by domain.js at load time.
import {prepareFixtures, extract, sceneLayout, edgesOf, validateShapes, uniqueSegments, unionPerimeter, polygonEdges, polygonArea, legacyBrowserStats, legacyPythonWidth, diffRecords, fmtRec, fmtRect, width, height, area, perimeter} from './domain.js';
import {Board, sceneBoard, escapeText as E, ROLE_COLOR, legendHtml, layerColor} from './board.js';
import {TEXT, REPO, SOURCE_URL} from './content.js';
import {PSEUDO, PSEUDO_NOTES} from './pseudo.js';
import {createLab, errText} from './lab.js';
import {createPlayer} from './player.js';
import {CHECKPOINTS, createTryMount} from './tryit.js';
import {CHALLENGES, grade, C8_CANDIDATES, C4_BUGGY} from './grade.js';

const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'zh';
const T = TEXT[lang];
document.documentElement.lang = T.lang;
document.title = `${T.title} · Pattern Matching 02`;

async function data(path) { const r = await fetch(path); if (!r.ok) throw new Error(`${path} (HTTP ${r.status})`); return r.json(); }
const KEY = 'pm02';
const store = {
  get(k, d = {}) { try { return JSON.parse(localStorage.getItem(`${KEY}-${k}`) || 'null') ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`${KEY}-${k}`, JSON.stringify(v)); } catch { /* storage unavailable: state is per page view */ } },
};
const links = html => html.replace('href="REPO"', `href="${REPO}"`).replace('href="SOURCE_URL"', `href="${SOURCE_URL}"`);
const zh = lang === 'zh';
const LAB_ERR = {zh: {err: {'shapes-not-list': '形状不是列表', 'not-a-shape': '不是矩形', id: '缺少 ID', 'dup-id': 'ID 重复', layer: '缺少层名', missing: '缺少 {f}', 'not-finite': '{f} 不是有限数', 'not-integer': '{f} 不是整数 DBU', 'zero-width': '宽度为 0', 'zero-height': '高度为 0', 'reversed-x': 'x0 > x1', 'reversed-y': 'y0 > y1'}},
  en: {err: {'shapes-not-list': 'not a list', 'not-a-shape': 'not a rectangle', id: 'no id', 'dup-id': 'duplicate id', layer: 'no layer', missing: '{f} missing', 'not-finite': '{f} is not finite', 'not-integer': '{f} is not an integer DBU', 'zero-width': 'zero width', 'zero-height': 'zero height', 'reversed-x': 'x0 > x1', 'reversed-y': 'y0 > y1'}}}[lang];

// ---------- lesson figures ----------
let figN = 0;
const FIG = {width: 520, height: 360, lang, compact: true};
const X = sc => extract(sceneLayout(sc), {trace: false});
function fig(F, kind) {
  const id = `fig-${kind}-${++figN}`;
  if (kind === 'A') return Board({scene: F.A, edges: X(F.A).edges, dims: 'A'}, {...FIG, id});
  if (kind === 'record') { const r = X(F.A); return Board({scene: F.A, edges: r.edges, selEdge: 'A:top', tags: ['A:top']}, {...FIG, id}); }
  if (kind === 'hv') { const r = X(F.thin); return Board({scene: F.thin, edges: r.edges, tags: ['D:top', 'D:left']}, {...FIG, id}); }
  if (kind === 'lshape') return Board({scene: F.lshape, bbox: true}, {...FIG, id});
  return sceneBoard(F[kind], {...FIG, id});
}
const table = (head, rows, cls = 'contrib') => `<div class="table-wrap"><table class="${cls}"><thead><tr>${head.map(h => `<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

function recordTable(recs) {
  return table(['ID', T.th.side, T.th.orient, T.th.ends, T.th.len], recs.map(e => [`<code>${E(e.id)}</code>`, E(e.side), e.orient, `<code>${E(fmtRec(e))}</code>`, `<b>${e.length}</b>`]));
}
function shapeTraceTable(F) {
  const r = extract(sceneLayout(F.tiny));
  const rows = r.trace.filter(s => s.op === 'group').map(s => {
    const sh = F.tiny.shapes[s.si];
    return [`<b>${E(sh.id)}</b>`, `<i class="swatch" style="--c:${layerColor(sh.layer)}"></i>${E(sh.layer)}`, `<code>${E(fmtRect(sh))}</code>`, width(sh), height(sh), area(sh), perimeter(sh), `<b>${s.counts.edges}</b>`, `${s.counts.h} · ${s.counts.v}`];
  });
  return table([T.th.shape, T.th.layer, '[x0, y0, x1, y1]', T.th.w, T.th.h, T.th.area, T.th.per, T.th.records, T.th.hv], rows);
}
function layerStatsTable(F) {
  const s = X(F.tiny).stats;
  const rows = s.layers.map(L => [`<i class="swatch" style="--c:${layerColor(L)}"></i>${E(L)}`, s.byLayer[L].shapes, `<b>${s.byLayer[L].edges}</b>`, s.byLayer[L].h, s.byLayer[L].v, s.byLayer[L].areaSum, s.byLayer[L].perimeterSum]);
  rows.push([`<b>Σ</b>`, s.shapeCount, `<b>${s.edgeCount}</b>`, s.hCount, s.vCount, `<b>${s.areaSum}</b>`, `<b>${s.perimeterSum}</b>`]);
  return `<h4>${E(T.layerTableTitle)}</h4>` + table([T.th.layer, T.th.shapes, T.th.edges, 'H', 'V', T.th.areaSum, T.th.perSum], rows);
}
function counterBody(F) {
  const rows = T.counterCases.map(([id, h]) => { const sc = F[id], r = X(sc); const L0 = sc.shapes[0].layer; return [E(h), `<b>${r.stats.edgeCount}</b>`, r.stats.perimeterSum, uniqueSegments(r.edges).length, sc.shapes.every(s => s.layer === L0) ? unionPerimeter(sc.shapes, L0).perimeter : `${[...new Set(sc.shapes.map(s => s.layer))].map(L => `${L}: ${unionPerimeter(sc.shapes, L).perimeter}`).join(' · ')}`]; });
  const figs = T.counterCases.map(([id, h, t]) => { const sc = F[id], r = X(sc); return `<article class="def"><div class="fig">${Board({scene: sc, edges: r.edges, tags: id === 'shared' ? ['A:right', 'B:left'] : id === 'twins' ? ['A1:top', 'A2:top'] : ['P:top', 'Q:top']}, {...FIG, id: `fig-ctr-${id}`})}</div><h4>${E(h)}</h4><p>${E(t)}</p></article>`; }).join('');
  return `<p>${T.counterIntro}</p><div class="defs">${figs}</div>${table(T.counterHead, rows)}<p class="callout">${T.counterNote}</p>`;
}
function invalidBody(F) {
  const rows = F._malformed.map(m => {
    const list = [...(m.after ?? []), m.shape];
    const v = validateShapes(list);
    const s = m.shape;
    return [E(m.name[lang]), `<code>${E(JSON.stringify(s))}</code>`, `<span class="badc">✗ ${E(v.errors.map(e => errText(LAB_ERR, e)).join(' · '))}</span>`];
  });
  const cases = T.edgeCases.map(([id, h, t]) => { const sc = F[id], r = X(sc); return `<article class="def"><div class="fig">${sceneBoard(sc, {...FIG, id: `fig-edge-${id}`})}</div><h4>${E(h)}</h4><p>${t}</p><p class="small muted">${E(T.th.shapes)} ${r.stats.shapeCount} · ${E(T.th.layer)} ${r.stats.layerCount} · ${E(T.th.edges)} ${r.stats.edgeCount}</p></article>`; }).join('');
  return `<p>${T.invalidIntro}</p>${table(T.invalidHead, rows)}<p>${T.edgeCasesIntro}</p><div class="defs">${cases}</div>`;
}
function auditTable(F) {
  const inputs = [['tiny', F.tiny.shapes], ['shared', F.shared.shapes], ['empty', []], ['A · x1 = 10.5', [{...F.A.shapes[0], x1: 10.5}]], ['A · x1 = 2', [{...F.A.shapes[0], x1: 2}]]];
  const rows = inputs.map(([name, sh]) => {
    const r = extract({units: 'DBU', shapes: sh}, {trace: false});
    const a = sh.find(s => s.id === 'A');
    return [`<code>${E(name)}</code>`, r.ok ? `<b>${r.stats.edgeCount}</b>` : `<span class="badc">✗ ${E(r.errors.map(e => errText(LAB_ERR, e)).join(' · '))}</span>`, legacyBrowserStats(sh).edgeCount, r.ok && a ? width(a) : '—', a ? legacyPythonWidth(a) : '—'];
  });
  return `<ul>${T.auditRules.map(([a, b]) => `<li><b>${E(a)}</b>: ${E(b)}</li>`).join('')}</ul>${table(T.auditHead, rows)}`;
}

function partBody(id, F) {
  const P = arr => arr.map(p => `<p>${p}</p>`).join('');
  if (id === 'why') return `${P(T.why)}<div class="fig wide-fig">${Board({scene: F.tiny, edges: X(F.tiny).edges, selShape: 'A'}, {width: 900, height: 560, lang, compact: false, id: 'fig-why', font: 20})}</div>${legendHtml(lang)}`;
  if (id === 'terms') return `<div class="defs">${T.terms.map(d => `<article class="def"><div class="fig">${fig(F, d.fig)}</div><h4>${d.term}</h4><p>${d.text}</p></article>`).join('')}</div>`;
  if (id === 'contract') return P(T.contractText);
  if (id === 'worked') return `<p>${T.workedIntro}</p><div class="fig-row"><div class="fig">${Board({scene: F.A, edges: X(F.A).edges, arrows: true, dims: 'A', tags: ['A:bottom', 'A:top', 'A:left', 'A:right'], inside: true}, {...FIG, id: 'fig-worked'})}</div>${recordTable(X(F.A).edges)}</div><p class="callout">${T.workedNote}</p>`;
  if (id === 'algo') return `<p>${T.algoIntro}</p><pre class="code">${E(PSEUDO[lang].map((l, i) => `${String(i + 1).padStart(2)}  ${l}`).join('\n'))}</pre><ul>${PSEUDO_NOTES[lang].map(n => `<li>${n}</li>`).join('')}</ul>`;
  if (id === 'trace') return `<p>${T.traceIntro}</p>${shapeTraceTable(F)}${layerStatsTable(F)}<p class="callout">${T.traceNote}</p>`;
  if (id === 'proof') return P(T.proofText);
  if (id === 'complexity') return `${P(T.complexityText)}${table(T.complexityHead, T.complexityRows.map(r => r.map(E)))}<p>${T.complexityNote}</p>`;
  if (id === 'counter') return counterBody(F);
  if (id === 'invalid') return invalidBody(F);
  if (id === 'metamorphic') return `<p>${T.metaIntro}</p>${table([zh ? '变换' : 'transform', zh ? '结果' : 'effect'], T.metaRows.map(r => r.map(E)))}`;
  if (id === 'polygon') { const v = F.lshape.polygon.vertices; return `<div class="fig-row"><div class="fig">${fig(F, 'lshape')}</div><div>${P(T.polygonText)}${table([zh ? '形状' : 'shape', zh ? '边' : 'edges', zh ? '面积' : 'area'], [[zh ? 'L 形多边形' : 'L-shaped polygon', `<b>${polygonEdges(v).length}</b>`, polygonArea(v)], [zh ? '外接矩形（错误替代）' : 'bounding box (a wrong substitute)', 4, `<span class="badc">${(Math.max(...v.map(p => p[0])) - Math.min(...v.map(p => p[0]))) * (Math.max(...v.map(p => p[1])) - Math.min(...v.map(p => p[1])))}</span>`]])}</div></div>`; }
  if (id === 'source') return `<p>${T.sourceIntro}</p>${auditTable(F)}<p class="callout">${T.auditNote}</p>`;
  if (id === 'limits') return P(T.limitsText);
  return '';
}

// ---------- challenges ----------
function challengeCard(ch, F) {
  const c = T.ch[ch.id], ui = T.chUi;
  const opts = k => ch.radio?.[k];
  const field = k => {
    const o = opts(k);
    if (o) return `<fieldset><legend>${E(c.labels[k])}</legend>${o.map(v => `<label><input type="radio" name="${ch.id}-${k}" value="${v}"> ${E(T.opt[v])}</label>`).join('')}</fieldset>`;
    if (ch.area?.includes(k)) return `<label class="numfield areafield">${E(c.labels[k])} <textarea name="${ch.id}-${k}" rows="4" autocomplete="off" spellcheck="false" placeholder="bottom 2 2 10 2"></textarea></label>`;
    return `<label class="numfield">${E(c.labels[k])} <input type="text" name="${ch.id}-${k}" autocomplete="off" spellcheck="false"></label>`;
  };
  let extra = '';
  if (ch.id === 'c4') extra = recordTable(C4_BUGGY(F.tiny.shapes));
  if (ch.id === 'c8') extra = `<div class="fig-row"><div class="fig">${sceneBoard(F.transfer, {...FIG, id: 'fig-c8'})}</div>${table(['ID', T.th.layer, '[x0, y0, x1, y1]'], C8_CANDIDATES.map(s => [s.id, s.layer, `<code>${E(fmtRect(s))}</code>`]))}</div>`;
  return `<article class="challenge" id="${ch.id}" data-id="${ch.id}">
    <header><h3>${E(c.title)}</h3><span class="tag cat">${E(T.cat[ch.category])}</span><span class="tag diff d${ch.difficulty}">${E(T.diff[ch.difficulty])}</span><span class="tag progress" data-k="progress"></span></header>
    <p class="goal"><b>${ui.goal}:</b> ${E(c.goal)}</p><p>${E(c.prompt)}</p>${extra}
    <form>${ch.fields.map(field).join('')}
      <div class="ch-actions">${ch.kind === 'state' ? `<button type="button" data-a="start">${ui.start}</button>` : ''}<button type="submit" class="primary">${ui.check}</button><button type="button" data-a="hint">${ui.hint1}</button><button type="button" data-a="answer">${ui.showAnswer}</button><button type="reset">${ui.retry}</button></div>
    </form>
    <div class="ch-hints" data-k="hints"></div><div class="ch-result" data-k="result" aria-live="polite"></div></article>`;
}

function wireChallenges(root, fixtures, lab) {
  const progress = store.get('progress');
  const drafts = store.get('drafts');
  const paint = () => root.querySelectorAll('.challenge').forEach(el => {
    const p = progress[el.dataset.id];
    const badge = el.querySelector('[data-k="progress"]');
    badge.textContent = p?.done ? (p.studied ? T.chUi.studied : T.chUi.independent) : T.chUi.notYet;
    badge.className = `tag progress ${p?.done ? (p.studied ? 'studied' : 'indep') : ''}`;
  });
  root.querySelectorAll('.challenge').forEach(el => {
    const ch = CHALLENGES.find(c => c.id === el.dataset.id), c = T.ch[ch.id];
    let hintLevel = 0;
    const form = el.querySelector('form');
    const answers = () => {
      const out = {};
      for (const k of ch.fields) {
        const inputs = [...form.querySelectorAll(`[name="${ch.id}-${k}"]`)];
        out[k] = inputs[0]?.type === 'radio' ? (inputs.find(i => i.checked)?.value ?? null) : (inputs[0]?.value ?? '');
      }
      return out;
    };
    // restore drafts (survive a language switch or reload)
    for (const [k, v] of Object.entries(drafts[ch.id] ?? {})) {
      const inputs = [...form.querySelectorAll(`[name="${ch.id}-${k}"]`)];
      if (inputs[0]?.type === 'radio') inputs.forEach(i => { i.checked = i.value === v; });
      else if (inputs[0]) inputs[0].value = v ?? '';
    }
    form.addEventListener('input', () => { drafts[ch.id] = answers(); store.set('drafts', drafts); });
    form.addEventListener('change', () => { drafts[ch.id] = answers(); store.set('drafts', drafts); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const isState = ch.kind === 'state';
      const active = isState && lab.activeChallenge() === ch.id;
      const g = grade(ch.id, {state: active ? lab.getState() : null, answers: answers(), fixtures, ops: active ? lab.ops() : {}});
      const names = {lab: zh ? '先点“在实验台中开始”，在实验台里完成' : 'press “Start in the lab” and do it there', ...(c.labels ?? {}), ...(c.check ?? {})};
      const res = el.querySelector('[data-k="result"]');
      if (g.pass) {
        progress[ch.id] = {...(progress[ch.id] ?? {}), done: true, studied: Boolean(progress[ch.id]?.sawAnswer)};
        store.set('progress', progress);
        res.className = 'ch-result ok';
        res.innerHTML = `<b>${T.chUi.pass}</b> ${E(c.explain)}`;
      } else {
        res.className = 'ch-result bad';
        res.innerHTML = `<b>${T.chUi.fail}</b> ${g.checks.map(x => `<span class="${x.ok ? 'okc' : 'badc'}">${x.ok ? '✓' : '✗'} ${E(names[x.key] ?? x.key)}${x.got !== undefined && x.got !== null && !x.ok ? ` (${E(x.got)})` : ''}</span>`).join(' ')}`;
      }
      paint();
    });
    form.addEventListener('reset', () => {
      el.querySelector('[data-k="result"]').textContent = ''; hintLevel = 0; el.querySelector('[data-k="hints"]').innerHTML = '';
      const hb = el.querySelector('[data-a="hint"]'); hb.textContent = T.chUi.hint1; hb.disabled = false;
      delete drafts[ch.id]; store.set('drafts', drafts);
      if (ch.kind === 'state' && lab.activeChallenge() === ch.id) lab.setup(ch);
    });
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'start') { lab.setup(ch); document.getElementById('lab').scrollIntoView(); }
      if (a === 'hint' && hintLevel < 2) {
        el.querySelector('[data-k="hints"]').innerHTML += `<p class="hint">${hintLevel === 0 ? T.chUi.hint1 : T.chUi.hint2}: ${E(c.hints[hintLevel])}</p>`;
        hintLevel++;
        e.target.textContent = T.chUi.hint2;
        e.target.disabled = hintLevel >= 2;
      }
      if (a === 'answer') {
        progress[ch.id] = {...(progress[ch.id] ?? {}), sawAnswer: true}; store.set('progress', progress);
        el.querySelector('[data-k="hints"]').innerHTML += `<p class="answer">${E(c.answer)}</p>`;
        paint();
      }
    });
  });
  paint();
}

function wireQuiz(root) {
  root.querySelectorAll('.quiz-item').forEach((el, i) => el.addEventListener('change', e => {
    const q = T.quiz[i], pick = Number(e.target.value);
    const fb = el.querySelector('.fb');
    fb.className = `fb ${pick === q.ok ? 'ok' : 'bad'}`;
    fb.textContent = `${pick === q.ok ? '✓' : '✗'} ${q.why}`;
  }));
}

function wireSlides(root, manifest) {
  const slides = manifest?.[lang] ?? manifest?.zh;
  if (!slides?.length) { root.querySelector('.slide-view').textContent = '—'; return; }
  let i = 0;
  const show = () => {
    const s = slides[i];
    root.querySelector('.slide-img').src = s.img; root.querySelector('.slide-img').alt = s.title;
    root.querySelector('.slide-notes-text').textContent = s.notes;
    root.querySelector('.slide-page').textContent = T.page(i + 1, slides.length);
  };
  root.querySelector('[data-a="prev"]').addEventListener('click', () => { i = Math.max(0, i - 1); show(); });
  root.querySelector('[data-a="next"]').addEventListener('click', () => { i = Math.min(slides.length - 1, i + 1); show(); });
  show();
}

// ---------- Python result picture: the records the learner's all_edges returned, drawn and compared ----------
export const PY_VIZ = ['A', 'shared', 'stack', 'tiny'];
function pyViz(root, fixtures) {
  const V = T.pyViz;
  const draw = (result, stale = false) => {
    const viz = result?.viz;
    if (!viz) { root.innerHTML = `<h4>${E(V.title)}</h4><p class="muted">${E(result ? V.bad : V.none)}</p>`; return; }
    const cards = Object.entries(viz).map(([sid, v]) => {
      const sc = fixtures[sid];
      if (!sc) return '';
      const ref = X(sc).edges;
      if (!v || !Array.isArray(v.edges)) return `<div class="pyviz-card bad"><h5>${E(sc.title[lang])}</h5><p class="bad">${E(v?.error ? V.raised : V.bad)}${v?.error ? `: ${E(v.error)}` : ''}</p></div>`;
      const got = v.edges.slice(0, 200);
      const d = diffRecords(got, ref);
      const drawable = got.filter(e => e && ['x0', 'y0', 'x1', 'y1'].every(k => Number.isFinite(e[k]))).map(e => ({...e, id: `${e.shape}:${e.side}`, orient: e.orient ?? (e.y0 === e.y1 ? 'H' : 'V'), length: e.length ?? 0}));
      const svg = Board({scene: sc, edges: drawable, student: true, fill: true, overlay: {edges: ref, color: ROLE_COLOR.ref}}, {width: 440, height: 300, lang, compact: true, id: `pyviz-${sid}`});
      const probs = d.problems.slice(0, 6).map(p => `${V.codes[p.code] ?? p.code}${p.key ? ` ${p.key}` : ''}${p.got !== undefined && Array.isArray(p.got) ? ` (${p.got.join(',')} ≠ ${p.want.join(',')})` : p.got !== undefined ? ` (${p.got} ≠ ${p.want})` : ''}`);
      return `<div class="pyviz-card ${d.ok ? 'ok' : 'bad'}"><h5>${E(sc.title[lang])}</h5>${svg}
        <p class="small">${E(V.yours)} · ${E(V.ref)}</p><p>${E(V.count(got.length, ref.length))}</p>
        <p class="${d.ok ? 'okc' : 'badc'}">${d.ok ? '✓ ' + E(V.match) : `✗ ${E(V.mismatch)}: ${E(probs.join(' · '))}${d.problems.length > 6 ? ' …' : ''}`}</p></div>`;
    }).join('');
    root.innerHTML = `<h4>${E(V.title)}</h4>${stale ? `<p class="python-stale">${E(V.stale)}</p>` : ''}<div class="pyviz-grid">${cards}</div><p class="small muted">${E(V.noTrace)}</p>`;
  };
  draw(null);
  let last = null;
  return {result(r) { last = r; draw(r); }, stale() { if (last) draw(last, true); }};
}

const sec = (id, no, title, intro, body, cls = '') => `<section id="${id}" class="section ${cls}"><div class="wrap">
  <div class="section-head"><div><p class="eyebrow">${no} / ${E(T.nav.find(n => n[0] === id)?.[1] ?? '')}</p><h2>${title}</h2></div>${intro ? `<p>${intro}</p>` : ''}</div>${body}</div></section>`;
const BRAND = '<svg viewBox="0 0 26 26" aria-hidden="true"><rect x="4" y="7" width="18" height="12" fill="none" stroke="#c9c0ad" stroke-width="1" stroke-dasharray="2 2"/><path d="M4 19H22" stroke="#0f6b5c" stroke-width="2.4"/><path d="M4 7H22" stroke="#0f6b5c" stroke-width="2.4"/><path d="M4 7V19M22 7V19" stroke="#946a17" stroke-width="2.4"/></svg>';

function wireNav() {
  const navLinks = [...document.querySelectorAll('.module-nav a')];
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.hash === `#${en.target.id}`));
  }), {rootMargin: '-45% 0px -50% 0px'});
  navLinks.forEach(a => { const el = document.querySelector(a.hash); if (el) io.observe(el); });
}

async function main() {
  const app = document.getElementById('app');
  app.textContent = T.loading;
  const [fx, films] = await Promise.all([data('data/fixtures.json'), data('data/films/index.json')]);
  const slidesManifest = await data('slides/manifest.json').catch(() => null);
  const fixtures = prepareFixtures(fx);
  const other = zh ? 'en' : 'zh';
  app.innerHTML = `
  <a class="skip" href="#main">${zh ? '跳到正文' : 'Skip to content'}</a>
  <header class="topbar"><div class="wrap"><a class="brand" href="./${lang === 'en' ? '?lang=en' : ''}">${BRAND}<span class="brand-name">Pattern Matching 02</span><span class="brand-sub">${E(T.title)}</span></a>
    <nav class="topnav" aria-label="${zh ? '页面' : 'Page'}"><a href="#films">${E(T.nav[1][1])}</a><a href="#lab">${E(T.nav[4][1])}</a><a href="#challenges">${E(T.nav[5][1])}</a><a href="${REPO}">GitHub</a></nav>
    <div class="lang-switch" role="group" aria-label="Language">${zh ? '<span aria-current="true" lang="zh-CN">中文</span><a href="?lang=en" lang="en" data-lang-switch>EN</a>' : '<a href="?lang=zh" lang="zh-CN" data-lang-switch>中文</a><span aria-current="true" lang="en">EN</span>'}</div></div></header>
  <nav class="module-nav" aria-label="${zh ? '本课各部分' : 'Sections'}"><div class="wrap">${T.nav.map(([id, l, n]) => `<a href="#${id}"><span>${n}</span>${E(l)}</a>`).join('')}</div></nav>
  <main id="main">
  <header class="mod-hero"><div class="wrap"><div><p class="eyebrow">${E(T.eyebrow)}</p><h1>${E(T.title)}</h1><p class="sub">${E(T.heroSub)}</p><p class="byline">${E(T.meta)}</p></div>
    <aside class="factbox"><dl>${T.facts.map(([k, v]) => `<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join('')}</dl></aside></div></header>
  ${sec('goals', '01', T.outcomesTitle, '', `<div class="grid-2"><div><ol class="objectives">${T.outcomes.map(o => `<li>${o}</li>`).join('')}</ol></div>
    <div><h3>${T.problemTitle}</h3><div class="problem">${T.problem.map(([k, v]) => `<div><b>${E(k)}</b><p>${E(v)}</p></div>`).join('')}</div></div></div>`)}
  ${sec('films', '02', T.filmsTitle, T.filmsIntro, '<div data-k="player"></div>', 'dark')}
  ${sec('lesson', '03', T.lessonTitle, '', `<div class="lesson-layout"><nav class="lesson-toc">${T.parts.map(([id, t], i) => `<a href="#${id}"><span>03.${i + 1}</span>${E(t)}</a>`).join('')}</nav>
    <div class="prose wide">${T.parts.map(([id, t], i) => `<div class="lesson-part" id="${id}"><span class="part-no">03.${i + 1}</span><h3>${t}</h3>${partBody(id, fixtures)}</div>`).join('')}</div></div>`)}
  ${sec('slides', '04', T.slidesTitle, `${T.slidesIntro} <a href="slides/edges-slides.${lang}.pdf">${T.slidesPdf}</a> · <a href="slides/edges-slides.${lang}.pptx">${T.slidesPptx}</a>`,
    `<div class="slides slide-view"><div class="slide-bar"><button type="button" class="btn small" data-a="prev">${T.prev}</button><span class="pageno slide-page"></span><button type="button" class="btn small" data-a="next">${T.next}</button></div>
     <div class="slide-stage"><img class="slide-img" alt="" width="1600" height="900"></div><div class="slide-notes"><h4>${zh ? '讲稿' : 'Notes'}</h4><p class="slide-notes-text"></p></div></div>`)}
  ${sec('lab', '05', T.labTitle, T.labIntro, '<div data-k="lab" class="lab"></div>', 'dark')}
  ${sec('challenges', '06', T.challengesTitle, T.challengesIntro, `<div class="challenges">${CHALLENGES.map(ch => challengeCard(ch, fixtures)).join('')}</div>`)}
  ${sec('quiz', '07', T.quizTitle, '', T.quiz.map((q, i) => `<fieldset class="quiz-item"><legend><span>${String(i + 1).padStart(2, '0')}</span> ${E(q.q)}</legend>${q.a.map((a, j) => `<label><input type="radio" name="quiz-${i}" value="${j}"> ${E(a)}</label>`).join('')}<p class="fb" aria-live="polite"></p></fieldset>`).join(''))}
  ${sec('python', '08', T.pythonTitle, T.pythonIntro, `<div data-python-lab></div><div class="pyviz" data-k="pyviz" aria-live="polite"></div><details class="offline-practice"><summary>${zh ? '离线练习与下载（可选）' : 'Offline practice and download (optional)'}</summary><ol class="objectives">${T.pythonSteps.map(s => `<li>${s}</li>`).join('')}</ol><p class="btn-row"><a class="btn" href="downloads/edges-python.zip" download>${T.pythonDownload}</a></p><p class="small muted">${T.pythonNote}</p></details>`)}
  ${sec('mistakes', '09', T.mistakesTitle, '', `<div class="mistakes">${T.mistakes.map(([a, b]) => `<div class="mistake"><h4>${a}</h4><p>${b}</p></div>`).join('')}</div>
    <div class="limits"><h3>${T.limitsTitle}</h3><ul class="prose">${T.limits.map(l => `<li>${l}</li>`).join('')}</ul></div>`)}
  ${sec('repro', '10', T.reproTitle, '', `<div class="grid-2"><div class="prose">${T.repro.map(p => `<p>${links(p)}</p>`).join('')}</div><div><h3>${T.sourcesTitle}</h3><ul class="credits-list">${T.sources.map(s => `<li>${links(s)}</li>`).join('')}</ul></div></div>`)}
  </main>
  <footer class="footer"><div class="wrap"><p>${T.footer}</p><p><a href="${REPO}">GitHub</a> · <a href="?lang=${other}" data-lang-switch>${T.switchTo}</a></p></div></footer>`;
  const savedLab = store.get('lab', null);
  const lab = createLab(app.querySelector('[data-k="lab"]'), {fixtures, text: T, lang, onChange: l => store.set('lab', l.save?.() ?? null)});
  if (savedLab) lab.restore(savedLab);
  window.labApi = lab; // exposed for the browser tests
  window.filmPlayer = createPlayer(app.querySelector('[data-k="player"]'), {fixtures, films, text: T, lang, lab, checkpoints: {defs: CHECKPOINTS, mountTry: createTryMount(fixtures), storeKey: KEY}});
  wireChallenges(app.querySelector('#challenges'), fixtures, lab);
  wireQuiz(app.querySelector('#quiz'));
  wireSlides(app.querySelector('#slides'), slidesManifest);
  wireNav();
  // Keep the reader's place when switching language.
  app.querySelectorAll('[data-lang-switch]').forEach(a => a.addEventListener('click', () => {
    store.set('lab', lab.save());
    const c = window.filmPlayer.current();
    if (c) store.set('film', {film: c.film, vlang: c.vlang, t: c.t, cue: c.state.cueId});
    const nearest = [...document.querySelectorAll('section.section')].find(s => s.getBoundingClientRect().bottom > 80);
    if (nearest) a.href = `${a.getAttribute('href').split('#')[0]}#${nearest.id}`;
  }));
  const viz = pyViz(app.querySelector('[data-k="pyviz"]'), fixtures);
  window.pyVizApi = viz;
  await createPythonLab(app.querySelector('[data-python-lab]'), {lang, onResult: r => viz.result(r), onEdit: () => viz.stale()});
  await window.filmPlayer.ready.catch(e => console.error(e));
  // Resume the film where the reader was before a language switch (same film, same cue, same time).
  const savedFilm = store.get('film', null);
  if (savedFilm?.film) {
    store.set('film', null);
    await window.filmPlayer.load(savedFilm.film, savedFilm.vlang).catch(() => {});
    const v = window.filmPlayer.video;
    const seek = () => { v.currentTime = savedFilm.t + 0.001; };
    if (v.readyState >= 1) seek(); else v.addEventListener('loadedmetadata', seek, {once: true});
  }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  window.appReady = true;
}

main().catch(e => {
  document.getElementById('app').innerHTML = `<p class="fatal">${E(T.loadError)}${E(String(e.message ?? e))}</p>`;
  window.appError = String(e);
  console.error(e);
});
