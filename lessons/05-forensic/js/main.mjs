import dataZh from "./data-zh.mjs?v=1";
import dataEn from "./data-en.mjs?v=1";
import { mountInteractive } from "./engine.mjs?v=1";
import { renderScene } from "./stage.mjs?v=1";
import { UI } from "./i18n.mjs?v=1";
import { mountLab } from "./lab.mjs?v=1";
import { mountQuiz } from "./quiz.mjs?v=1";
const packs = { zh: dataZh, en: dataEn }, params = new URLSearchParams(location.search);
const initAudio = (params.get("lang") || localStorage.getItem("ctc-lang") || "zh") === "en" ? "en" : "zh";
let curLang = initAudio, subMode = ["zh", "en", "both", "off"].includes(params.get("sub")) ? params.get("sub") : initAudio;
let engineApi = null, curSceneKey = "", curUttId = "", lastCapKey = "";
const fmt = (s) => `${Math.floor(Math.max(0, Math.floor(s || 0)) / 60)}:${String(Math.max(0, Math.floor(s || 0)) % 60).padStart(2, "0")}`;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function jumpToScene(key) { const sc = (packs[curLang]?.scenes || []).find((x) => x.key === key); if (sc && engineApi) { document.getElementById("watch")?.scrollIntoView({ behavior: "smooth" }); engineApi.locate(sc.start + 0.05); } }
const labApi = mountLab(document.getElementById("lab"), () => curLang);
const quizApi = mountQuiz(document.getElementById("quiz-list"), () => curLang, jumpToScene);
function renderSidebars(data) {
  const ch = document.getElementById("chapters"); if (ch) { ch.innerHTML = (data.scenes || []).map((sc, i) => `<button type="button" data-seek="${sc.start}"><span class="mono">${fmt(sc.start)}</span> ${i + 1}. ${esc(sc.title)}</button>`).join(""); ch.querySelectorAll("[data-seek]").forEach((b) => b.addEventListener("click", () => engineApi?.locate(Number(b.dataset.seek) + 0.05))); }
  const tr = document.getElementById("transcript"); if (tr) { tr.innerHTML = (data.captions || []).map((c) => `<button type="button" data-seek="${c.start}" data-uid="${c.utteranceId}"><span class="mono">${fmt(c.start)}</span> ${esc(c.text)}</button>`).join(""); tr.querySelectorAll("[data-seek]").forEach((b) => b.addEventListener("click", () => engineApi?.locate(Number(b.dataset.seek) + 0.05))); }
  const mk = document.getElementById("seek-markers"); if (mk && data.duration) mk.innerHTML = (data.scenes || []).filter((sc) => sc.question).map((sc) => `<span class="seek-dot" style="left:${Math.min(98, Math.max(2, (sc.end / data.duration) * 100)).toFixed(2)}%"></span>`).join("");
}
function applyPage(lang) {
  curLang = lang === "en" ? "en" : "zh"; try { localStorage.setItem("ctc-lang", curLang); } catch {}
  const s = UI[curLang]; document.documentElement.lang = curLang === "en" ? "en" : "zh-CN";
  const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
  for (const [id, k] of [["brand-text","brand"],["nav-watch","navWatch"],["nav-lab","navLab"],["nav-quiz","navQuiz"],["page-eyebrow","eyebrow"],["page-h1","h1"],["page-lead","lead"],["page-byline","byline"],["tab-chapters","tabChapters"],["tab-transcript","tabTranscript"],["tab-notes","tabNotes"],["whatif-title","whatifTitle"],["note-stamp","noteStamp"],["lab-kicker","labKicker"],["lab-h2","labH2"],["lab-lead","labLead"],["lab-reset","labReset"],["lab-code-sum","labCodeSum"],["quiz-h2","quizH2"],["quiz-sub","quizSub"]]) set(id, s[k]);
  const fl = document.getElementById("fact-list"); if (fl) fl.innerHTML = s.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
  const wi = document.getElementById("whatif-list"); if (wi) { wi.innerHTML = s.whatifs.map((w) => `<button type="button" data-key="${w.key}">${esc(w.label)}</button>`).join(""); wi.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => jumpToScene(b.dataset.key))); }
  const nb = document.getElementById("note-box"); if (nb) nb.placeholder = s.notePlaceholder;
  renderSidebars(packs[curLang]); labApi.refresh(); quizApi.refresh();
}
function updateBilingualOverlay(state, data) {
  if (subMode !== "both") return;
  const capEl = document.getElementById("caption"); if (!capEl) return;
  const cue = (data.captions || []).find((c) => state.time >= c.start && state.time < c.end);
  if (!cue) { capEl.innerHTML = ""; capEl.hidden = true; lastCapKey = ""; return; }
  if (cue.utteranceId === lastCapKey) return; lastCapKey = cue.utteranceId;
  const other = data.lang === "zh" ? "en" : "zh";
  const alt = (packs[other].captions || []).find((c) => c.utteranceId === cue.utteranceId)?.text || "";
  capEl.innerHTML = `<span class="kw spoken">${esc(cue.text)}</span>` + (alt ? `<span class="cap-sub">${esc(alt)}</span>` : ""); capEl.hidden = false;
}
applyPage(curLang);
mountInteractive({ data: packs[initAudio], lang: initAudio, audioUrl: `media/${initAudio}.m4a?v=${String(packs[initAudio].audioSha256 || "").slice(0, 10)}`, packs, audioLang: initAudio, subLang: subMode === "both" ? initAudio : subMode, adapter: { renderScene, trialBaseline: () => ({}), reportTrial: () => "", wire: (api) => { engineApi = api; const subSel = document.getElementById("sub-lang"); if (subSel) subSel.value = subMode; subSel?.addEventListener("change", (ev) => { subMode = ev.target.value; lastCapKey = ""; if (subMode === "both") { ev.stopImmediatePropagation(); api.setCaptionLang(curLang); subSel.value = "both"; } }, true); }, syncBench: (state, scene, data) => { updateBilingualOverlay(state, data); if (scene?.key !== curSceneKey) { curSceneKey = scene?.key || ""; document.querySelectorAll("#chapters button").forEach((b, i) => b.classList.toggle("on", (data.scenes[i]?.key || "") === curSceneKey)); } const cue = (data.captions || []).find((c) => state.time >= c.start && state.time < c.end); const uid = cue?.utteranceId || ""; if (uid !== curUttId) { curUttId = uid; document.querySelectorAll("#transcript button").forEach((b) => b.classList.toggle("on", b.dataset.uid === curUttId)); } }, applyI18n: (d) => applyPage(d.lang) } });
document.querySelectorAll(".side-tab").forEach((tab) => tab.addEventListener("click", () => { document.querySelectorAll(".side-tab").forEach((t) => t.classList.toggle("active", t === tab)); document.querySelectorAll(".side-pane").forEach((p) => p.classList.toggle("active", p.id === "pane-" + tab.dataset.side)); }));
document.getElementById("btn-focus")?.addEventListener("click", () => { document.getElementById("lesson-player")?.classList.toggle("is-focus"); setTimeout(() => engineApi?.fitStage?.(), 20); });
document.getElementById("note-stamp")?.addEventListener("click", () => { const nb = document.getElementById("note-box"); if (nb) nb.value = (nb.value ? nb.value + "\n" : "") + `[${fmt(engineApi?.state?.time || 0)}] `; });
window.addEventListener("message", (e) => { if (e.data && (e.data.type === "ctc-lang" || e.data.type === "lc-lang")) { const next = e.data.lang === "en" ? "en" : "zh"; if (next !== curLang) { subMode = next; engineApi?.setAudioLang?.(next); } } });
