// Slide deck renderer: each slide is HTML with a figure drawn by the shared Board() from the fixtures; the figure
// request is resolved by the same resolveBoard() the films use, so every record on a slide comes from domain.js.
import {prepareFixtures} from './domain.js';
import {Board, escapeText as E} from './board.js';
import {resolveBoard} from './timeline.js';
import {PSEUDO} from './pseudo.js';
import {TEXT} from './content.js';

let figN = 0;
export function slideFigure(fixtures, spec, lang) {
  return Board(resolveBoard(fixtures, spec), {width: 680, height: 560, lang, compact: false, font: 18, id: `slide-fig-${spec.scene}-${++figN}`});
}

function codeBlock(kind, lang) {
  if (kind === 'complexity') { const T = TEXT[lang]; return `<table class="s-table"><thead><tr>${T.complexityHead.map(h => `<th>${E(h)}</th>`).join('')}</tr></thead><tbody>${T.complexityRows.slice(0, 4).map(r => `<tr>${r.map(c => `<td>${E(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
  return `<pre class="s-code">${E(PSEUDO[lang].map((l, i) => `${String(i + 1).padStart(2)}  ${l}`).join('\n'))}</pre>`;
}

export function renderDeck(root, {fixtures, slides, lang}) {
  const n = slides.length;
  root.innerHTML = slides.map((s, i) => {
    const t = s[lang];
    const fig = s.fig ? `<div class="s-fig">${slideFigure(fixtures, s.fig, lang)}</div>` : s.code ? codeBlock(s.code, lang) : '';
    return `<section class="slide ${i === 0 ? 'title-slide' : ''}" data-i="${i + 1}"><h1>${E(t.title)}</h1><div class="s-body"><ul>${t.bullets.map(b => `<li>${E(b)}</li>`).join('')}</ul>${fig}</div>
      <footer><span>Pattern Matching Lesson 02 · ${lang === 'zh' ? '边与多边形' : 'Edges and polygons'}</span><span class="pn">p${i + 1}/${n}</span></footer></section>`;
  }).join('');
}

export async function boot() {
  const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  const [fx, deck] = await Promise.all([fetch('data/fixtures.json').then(r => r.json()), fetch('data/slides.json').then(r => r.json())]);
  renderDeck(document.getElementById('deck'), {fixtures: prepareFixtures(fx), slides: deck.slides, lang});
  await document.fonts.ready;
  window.deck = deck; window.slidesReady = true;
}
