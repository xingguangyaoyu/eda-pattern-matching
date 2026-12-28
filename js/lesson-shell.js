/* Generic Canonical Lesson Shell Controller (zero hardcode).
 * Supports:
 *  - mode "native-video": single unified player + VTT dual captions + Chapters / Transcript / Notes
 *  - mode "stage-embed": scoped real-time animation iframe (feedback-loop-free autoSizeIframe)
 *  - Unified below-the-fold spine: takeaways + scoped lab iframe + built-in bilingual quiz + footer
 *  - Live ZH/EN sync with scroll preservation & postMessage({ type: "ctc-lang", lang })
 *  - 3-tier mobile landscape fullscreen fallback
 */
(function () {
  "use strict";

  var LANG_KEY = window.CTC_LANG_KEY || "ctc-lang";
  var params = new URLSearchParams(location.search);
  var lessonId = params.get("id") || "";
  var lang = "zh";
  try {
    var ql = params.get("lang");
    if (ql === "zh" || ql === "en") lang = ql;
    else if (localStorage.getItem(LANG_KEY) === "en") lang = "en";
  } catch (e) {}

  var UI = {
    zh: {
      hub: "首页", watch: "01 讲解", lab: "02 实验", quiz: "03 自测",
      jumpLab: "直达实验 ↓", origin: "原站 ↗",
      prev: "← 上一课", next: "下一课 →", directory: "课程目录",
      play: "播放", pause: "暂停", mute: "静音", unmute: "取消静音",
      focus: "专注", unfocus: "显示侧栏", fs: "全屏", exitFs: "退出全屏",
      chapters: "章节", transcript: "字幕稿", notes: "笔记", search: "搜索字幕…",
      noNotes: "本课暂无补充笔记。", noTr: "暂无字幕稿。",
      capOff: "字幕: 关", capZh: "字幕: 中", capEn: "字幕: 英", capBoth: "字幕: 中+英",
      audioZh: "音轨: 中文", audioEn: "音轨: EN", audioDef: "音轨: 默认",
      takeaways: "核心要点", labKicker: "课程实验 · LAB", quizKicker: "课后自测 · QUIZ",
      submit: "提交答案", reset: "重做", ok: "正确", bad: "再看一眼", miss: "未作答",
      score: function (r, n) { return "答对 " + r + " / " + n + " 题"; },
      footDone: function (d) { return "第 " + d.num + " 课 · " + pick(d.title) + " · 本课完成"; },
      footNote: "本页提供统一学习结构；影片、图文与实验版权归原作者所有。",
      shortcut: "Space 播放 · ←/→ 跳转 · C 字幕 · F 全屏",
      author: "作者", repo: "仓库", license: "许可",
      loadErr: "无法加载课程数据，请检查 data/manifest.json 与 URL 参数 ?id=..."
    },
    en: {
      hub: "Home", watch: "01 Watch", lab: "02 Lab", quiz: "03 Quiz",
      jumpLab: "Jump to lab ↓", origin: "Original ↗",
      prev: "← Previous", next: "Next →", directory: "All lessons",
      play: "Play", pause: "Pause", mute: "Mute", unmute: "Unmute",
      focus: "Focus", unfocus: "Sidebar", fs: "Fullscreen", exitFs: "Exit",
      chapters: "Chapters", transcript: "Transcript", notes: "Notes", search: "Search transcript…",
      noNotes: "No extra notes for this lesson.", noTr: "No transcript available.",
      capOff: "CC: Off", capZh: "CC: ZH", capEn: "CC: EN", capBoth: "CC: ZH+EN",
      audioZh: "Audio: ZH", audioEn: "Audio: EN", audioDef: "Audio: Default",
      takeaways: "Key takeaways", labKicker: "HANDS-ON LAB", quizKicker: "SELF-CHECK · QUIZ",
      submit: "Check answers", reset: "Reset", ok: "Correct", bad: "Not quite", miss: "No answer",
      score: function (r, n) { return r + " / " + n + " correct"; },
      footDone: function (d) { return "Lesson " + d.num + " · " + pick(d.title) + " · complete"; },
      footNote: "Unified presentation shell; original texts, media and labs remain with their authors.",
      shortcut: "Space play · ←/→ seek · C captions · F fullscreen",
      author: "Author", repo: "Repo", license: "License",
      loadErr: "Could not load lesson data. Check data/manifest.json and ?id=..."
    }
  };

  function $(id) { return document.getElementById(id); }
  function pick(v) {
    if (v && typeof v === "object") return v[lang] || v.zh || v.en || "";
    return v == null ? "" : String(v);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmt(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "0:00";
    var s = Math.floor(sec);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  /* -------- Feedback-loop-free iframe auto-sizer & scoped CSS injector -------- */
  function attachIframeAutoSize(frame, embedCss, minH) {
    var lastH = 0, ro = null;
    function inject() {
      try {
        var doc = frame.contentDocument;
        if (!doc || !doc.body) return;
        doc.documentElement.classList.add("ctc-embed");
        if (lessonId) doc.documentElement.setAttribute("data-ctc-lesson", lessonId);
        if (!doc.getElementById("ctc-embed-base")) {
          var st = doc.createElement("style");
          st.id = "ctc-embed-base";
          st.textContent =
            "html.ctc-embed,html.ctc-embed body{height:auto!important;min-height:0!important;overflow-x:hidden!important;margin:0!important;}" +
            "html.ctc-embed{scrollbar-width:none!important;}" +
            "html.ctc-embed::-webkit-scrollbar,html.ctc-embed body::-webkit-scrollbar{width:0!important;height:0!important;display:none!important;}" +
            "html.ctc-embed [hidden]{display:none!important;}";
          (doc.head || doc.documentElement).appendChild(st);
        }
        if (embedCss) {
          var href = new URL(embedCss, location.href).href;
          var old = doc.getElementById("ctc-embed-lesson");
          if (old) { if (old.href !== href) old.href = href; }
          else {
            var ln = doc.createElement("link");
            ln.id = "ctc-embed-lesson"; ln.rel = "stylesheet"; ln.href = href;
            (doc.head || doc.documentElement).appendChild(ln);
          }
        }
        var target = doc.querySelector("main") || doc.body;
        if (doc.defaultView && typeof doc.defaultView.ResizeObserver === "function") {
          if (ro) ro.disconnect();
          ro = new doc.defaultView.ResizeObserver(measure);
          ro.observe(target);
        }
      } catch (e) {}
      measure();
    }
    function measure() {
      try {
        var doc = frame.contentDocument;
        if (!doc || !doc.body) return;
        var target = doc.querySelector("main") || doc.body;
        var h = Math.ceil(Math.max(target.getBoundingClientRect().height || 0, target.scrollHeight || 0));
        var next = Math.max(minH || 520, Math.min(h + 12, 50000));
        if (Math.abs(next - lastH) > 4) { lastH = next; frame.style.height = next + "px"; }
      } catch (e) {}
    }
    frame.addEventListener("load", function () {
      inject();
      setTimeout(measure, 250);
      setTimeout(measure, 900);
      setTimeout(measure, 2000);
    });
    window.addEventListener("resize", measure);
    return { measure: measure, inject: inject };
  }

  function broadcastLang(frame) {
    if (!frame || !frame.contentWindow) return;
    try { frame.contentWindow.postMessage({ type: "ctc-lang", lang: lang }, "*"); } catch (e) {}
  }

  /* -------- 3-tier mobile landscape fullscreen -------- */
  function lockLandscape() {
    try {
      var p = screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape");
      if (p && typeof p.catch === "function") p.catch(function () {});
    } catch (e) {}
  }
  function unlockOrientation() {
    try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
  }
  function toggleFullscreen(playerEl, videoEl, onChange) {
    var notify = function () { if (typeof onChange === "function") onChange(); };
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      Promise.resolve(ex && ex.call(document)).catch(function () {});
      unlockOrientation(); notify(); return;
    }
    if (playerEl.classList.contains("is-pseudo-fs")) {
      playerEl.classList.remove("is-pseudo-fs");
      document.body.classList.remove("ctc-no-scroll");
      unlockOrientation(); notify(); return;
    }
    var req = playerEl.requestFullscreen || playerEl.webkitRequestFullscreen;
    if (typeof req === "function") {
      Promise.resolve(req.call(playerEl)).then(function () { lockLandscape(); notify(); }).catch(function () {
        if (videoEl && typeof videoEl.webkitEnterFullscreen === "function") {
          try { videoEl.webkitEnterFullscreen(); return; } catch (e) {}
        }
        playerEl.classList.add("is-pseudo-fs");
        document.body.classList.add("ctc-no-scroll");
        lockLandscape(); notify();
      });
      return;
    }
    if (videoEl && typeof videoEl.webkitEnterFullscreen === "function") {
      try { videoEl.webkitEnterFullscreen(); return; } catch (e) {}
    }
    playerEl.classList.add("is-pseudo-fs");
    document.body.classList.add("ctc-no-scroll");
    lockLandscape(); notify();
  }

  /* -------- Lightweight WebVTT parser -------- */
  function parseTime(ts) {
    var parts = ts.trim().replace(",", ".").split(":").map(Number);
    if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
    if (parts.length === 2) return parts[0] * 60 + parts[1];
    return 0;
  }
  function parseVtt(text) {
    var cues = [];
    var blocks = String(text || "").replace(/\r\n?/g, "\n").split(/\n{2,}/);
    blocks.forEach(function (blk) {
      var lines = blk.trim().split("\n");
      var arrow = lines.findIndex(function (l) { return l.indexOf("-->") >= 0; });
      if (arrow < 0) return;
      var m = lines[arrow].match(/([\d:.,]+)\s*-->\s*([\d:.,]+)/);
      if (!m) return;
      var txt = lines.slice(arrow + 1).join(" ").replace(/<[^>]+>/g, "").trim();
      if (txt) cues.push({ start: parseTime(m[1]), end: parseTime(m[2]), text: txt });
    });
    return cues;
  }
  function findCue(cues, t) {
    for (var i = 0; i < cues.length; i++) {
      if (t >= cues[i].start && t <= cues[i].end) return i;
    }
    return -1;
  }

  /* -------- State -------- */
  var manifest = null, D = null, idx = -1;
  var cues = { zh: [], en: [] }, capMode = "both", activeAudio = "", playerWired = false;
  var stageSizer = null, labSizer = null;
  var stageUrlLoaded = "", labUrlLoaded = "";

  /* -------- Unified native video player -------- */
  function wirePlayerOnce() {
    if (playerWired) return;
    playerWired = true;
    var player = $("ctc-player"), video = $("ctc-video"), seek = $("ctc-seek");
    var scrubbing = false;

    function togglePlay() {
      if (video.paused) video.play().catch(function () {});
      else video.pause();
    }
    $("ctc-stage-wrap").addEventListener("click", togglePlay);
    $("ctc-play-btn").addEventListener("click", togglePlay);
    $("ctc-big-play").addEventListener("click", function (e) { e.stopPropagation(); togglePlay(); });
    $("ctc-speed").addEventListener("change", function () { video.playbackRate = Number(this.value) || 1; });
    $("ctc-mute-btn").addEventListener("click", function () { video.muted = !video.muted; syncPlayerLabels(); });
    $("ctc-focus-btn").addEventListener("click", function () { player.classList.toggle("is-focus"); syncPlayerLabels(); });
    $("ctc-fs-btn").addEventListener("click", function () { toggleFullscreen(player, video, syncPlayerLabels); });
    document.addEventListener("fullscreenchange", syncPlayerLabels);

    $("ctc-audio-sel").addEventListener("change", function () {
      var next = this.value;
      if (!D || !D.video || !D.video.sources || !D.video.sources[next]) return;
      var t = video.currentTime || 0, wasPlaying = !video.paused;
      activeAudio = next;
      video.src = D.video.sources[next];
      video.addEventListener("loadedmetadata", function restore() {
        video.removeEventListener("loadedmetadata", restore);
        try { video.currentTime = Math.min(t, video.duration || t); } catch (e) {}
        if (wasPlaying) video.play().catch(function () {});
      });
    });

    $("ctc-cap-sel").addEventListener("change", function () { capMode = this.value; renderCaption(); });
    seek.addEventListener("input", function () {
      scrubbing = true;
      if (Number.isFinite(video.duration) && video.duration > 0) video.currentTime = Number(seek.value);
      syncTime();
    });
    seek.addEventListener("change", function () { scrubbing = false; syncTime(); });

    document.querySelectorAll(".ctc-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        var name = tab.getAttribute("data-tab");
        document.querySelectorAll(".ctc-tab").forEach(function (t) { t.classList.toggle("active", t === tab); });
        $("ctc-chapters").hidden = name !== "chapters";
        $("ctc-transcript").hidden = name !== "transcript";
        $("ctc-notes").hidden = name !== "notes";
      });
    });
    $("ctc-tr-search").addEventListener("input", renderTranscript);

    function syncTime() {
      var dur = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : 0;
      if (!scrubbing) { seek.max = String(dur || 100); seek.value = String(video.currentTime || 0); }
      $("ctc-clock").textContent = fmt(video.currentTime) + " / " + fmt(dur);
      renderCaption();
      highlightChapter(video.currentTime || 0);
    }
    ["play", "pause", "volumechange", "ended"].forEach(function (ev) { video.addEventListener(ev, syncPlayerLabels); });
    ["loadedmetadata", "durationchange", "timeupdate", "seeked"].forEach(function (ev) { video.addEventListener(ev, syncTime); });
    video.addEventListener("loadedmetadata", renderChapterTicks);

    document.addEventListener("keydown", function (e) {
      if (D && D.mode !== "native-video") return;
      var tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") { e.preventDefault(); togglePlay(); }
      else if (e.key === "ArrowLeft") { video.currentTime = Math.max(0, (video.currentTime || 0) - 5); }
      else if (e.key === "ArrowRight") { video.currentTime = Math.min(video.duration || 1e9, (video.currentTime || 0) + 5); }
      else if (e.key === "c" || e.key === "C") {
        capMode = capMode === "off" ? (cues.zh.length && cues.en.length ? "both" : (cues.en.length ? "en" : "zh")) : "off";
        $("ctc-cap-sel").value = capMode; renderCaption();
      } else if (e.key === "f" || e.key === "F") { toggleFullscreen(player, video, syncPlayerLabels); }
    });
  }

  function syncPlayerLabels() {
    var T = UI[lang], player = $("ctc-player"), video = $("ctc-video");
    player.classList.toggle("is-playing", !video.paused);
    $("ctc-play-btn").textContent = video.paused ? T.play : T.pause;
    $("ctc-mute-btn").textContent = video.muted ? T.unmute : T.mute;
    $("ctc-focus-btn").textContent = player.classList.contains("is-focus") ? T.unfocus : T.focus;
    var inFs = Boolean(document.fullscreenElement || player.classList.contains("is-pseudo-fs"));
    $("ctc-fs-btn").textContent = inFs ? T.exitFs : T.fs;
  }

  function renderChapterTicks() {
    var video = $("ctc-video"), dur = video.duration || 0, ticks = $("ctc-ticks");
    if (!dur || !D || !D.video || !D.video.chapters) { ticks.innerHTML = ""; return; }
    ticks.innerHTML = D.video.chapters.map(function (c) {
      var pct = Math.max(0, Math.min(100, (c.t / dur) * 100));
      return '<span class="ctc-tick" style="left:' + pct.toFixed(2) + '%"></span>';
    }).join("");
  }

  function highlightChapter(t) {
    var btns = document.querySelectorAll("#ctc-chapters button");
    if (!btns.length) return;
    var active = 0;
    btns.forEach(function (b, i) { if (Number(b.getAttribute("data-t")) <= t + 0.3) active = i; });
    btns.forEach(function (b, i) { b.classList.toggle("on", i === active); });
  }

  function renderCaption() {
    var box = $("ctc-caption"), t = $("ctc-video").currentTime || 0;
    if (capMode === "off" || (!cues.zh.length && !cues.en.length)) { box.hidden = true; return; }
    var iz = findCue(cues.zh, t), ie = findCue(cues.en, t);
    var tz = iz >= 0 ? cues.zh[iz].text : "", te = ie >= 0 ? cues.en[ie].text : "";
    var html = "";
    if (capMode === "both") {
      if (lang === "en") html = (te ? esc(te) : "") + (tz ? '<span class="cap-sub">' + esc(tz) + "</span>" : "");
      else html = (tz ? esc(tz) : "") + (te ? '<span class="cap-sub">' + esc(te) + "</span>" : "");
    } else if (capMode === "zh") html = esc(tz);
    else if (capMode === "en") html = esc(te);
    box.innerHTML = html;
    box.hidden = !html;
  }

  function renderTranscript() {
    var list = cues[lang].length ? cues[lang] : (cues.en.length ? cues.en : cues.zh);
    var q = ($("ctc-tr-search").value || "").trim().toLowerCase();
    var el = $("ctc-tr-list");
    if (!list.length) { el.innerHTML = '<p class="ctc-note-item">' + esc(UI[lang].noTr) + "</p>"; return; }
    el.innerHTML = list.filter(function (c) { return !q || c.text.toLowerCase().indexOf(q) >= 0; }).map(function (c) {
      return '<button type="button" class="ctc-tr-item" data-t="' + c.start + '"><time>' + fmt(c.start) + "</time><span>" + esc(c.text) + "</span></button>";
    }).join("");
    el.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = $("ctc-video"); v.currentTime = Number(b.getAttribute("data-t")) || 0; v.play().catch(function () {});
      });
    });
  }

  function setupNativeVideo(vcfg) {
    wirePlayerOnce();
    var video = $("ctc-video");
    video.removeAttribute("controls");
    if (vcfg.poster) video.setAttribute("poster", vcfg.poster);
    var sources = vcfg.sources || {};
    var keys = Object.keys(sources);
    var audioSel = $("ctc-audio-sel");
    if (keys.length > 1) {
      audioSel.hidden = false;
      activeAudio = sources[lang] ? lang : keys[0];
    } else {
      audioSel.hidden = true;
      activeAudio = keys[0] || "default";
    }
    if (sources[activeAudio]) video.src = sources[activeAudio];

    cues = { zh: [], en: [] };
    var tracks = vcfg.tracks || {};
    var loads = [];
    if (tracks.zh) loads.push(fetch(tracks.zh).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { cues.zh = parseVtt(t); }).catch(function () {}));
    if (tracks.en) loads.push(fetch(tracks.en).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { cues.en = parseVtt(t); }).catch(function () {}));
    Promise.all(loads).then(function () {
      var hasAny = cues.zh.length || cues.en.length;
      if (vcfg.burnInSubtitles) capMode = "off";
      else if (cues.zh.length && cues.en.length) capMode = "both";
      else capMode = cues.en.length ? "en" : (cues.zh.length ? "zh" : "off");
      renderCapOptions();
      renderCaption();
      renderTranscript();
      $("ctc-cap-sel").hidden = !hasAny;
    });
  }

  function renderCapOptions() {
    var T = UI[lang], sel = $("ctc-cap-sel"), opts = ['<option value="off">' + esc(T.capOff) + "</option>"];
    if (cues.zh.length && cues.en.length) opts.push('<option value="both">' + esc(T.capBoth) + "</option>");
    if (cues.zh.length) opts.push('<option value="zh">' + esc(T.capZh) + "</option>");
    if (cues.en.length) opts.push('<option value="en">' + esc(T.capEn) + "</option>");
    sel.innerHTML = opts.join("");
    sel.value = capMode;
  }

  /* -------- Unified native quiz renderer -------- */
  var LETTERS = "ABCDEFGH";
  function renderQuiz() {
    var sec = $("ctc-quiz");
    if (!D || !D.quiz || !Array.isArray(D.quiz.items) || !D.quiz.items.length) {
      sec.hidden = true; $("jump-quiz").hidden = true; return;
    }
    var T = UI[lang];
    sec.hidden = false; $("jump-quiz").hidden = false;
    $("quiz-kicker").textContent = T.quizKicker;
    $("quiz-title").textContent = pick(D.quiz.title) || T.quiz;
    $("quiz-lead").textContent = pick(D.quiz.lead);

    var form = $("ctc-quiz-form");
    var items = D.quiz.items;
    form.innerHTML =
      '<ol class="ctc-quiz-list">' +
      items.map(function (it, i) {
        return '<li class="ctc-quiz-item" data-i="' + i + '">' +
          '<p class="ctc-quiz-q"><span class="ctc-quiz-num">' + String(i + 1).padStart(2, "0") + "</span><span>" + esc(pick(it.q)) + "</span></p>" +
          '<div class="ctc-quiz-opts">' +
          (it.opts || []).map(function (o, j) {
            return '<label class="ctc-quiz-opt"><input type="radio" name="ctcq-' + i + '" value="' + j + '">' +
              '<span class="ctc-quiz-let">' + LETTERS.charAt(j) + "</span><span>" + esc(pick(o)) + "</span></label>";
          }).join("") +
          '</div><p class="ctc-quiz-fb" hidden></p></li>';
      }).join("") +
      "</ol>" +
      '<div class="ctc-quiz-foot">' +
        '<button type="submit" class="ctc-jump-btn">' + esc(T.submit) + "</button>" +
        '<button type="button" class="ctc-ghost-btn" id="ctc-quiz-reset">' + esc(T.reset) + "</button>" +
        '<span class="ctc-quiz-score" id="ctc-quiz-score" role="status"></span>' +
      "</div>";

    form.onsubmit = function (ev) {
      ev.preventDefault();
      var right = 0;
      items.forEach(function (it, i) {
        var li = form.querySelector('li[data-i="' + i + '"]');
        var picked = li.querySelector("input:checked");
        var opts = li.querySelectorAll(".ctc-quiz-opt");
        opts.forEach(function (o, j) { o.classList.remove("is-correct", "is-wrong"); if (j === it.ans) o.classList.add("is-correct"); });
        var fb = li.querySelector(".ctc-quiz-fb");
        fb.hidden = false;
        if (!picked) { fb.className = "ctc-quiz-fb is-miss"; fb.textContent = T.miss + " · " + pick(it.exp); }
        else if (Number(picked.value) === it.ans) { right++; fb.className = "ctc-quiz-fb is-ok"; fb.textContent = "✓ " + T.ok + " · " + pick(it.exp); }
        else { opts[Number(picked.value)].classList.add("is-wrong"); fb.className = "ctc-quiz-fb is-bad"; fb.textContent = "✗ " + T.bad + " · " + pick(it.exp); }
      });
      $("ctc-quiz-score").textContent = T.score(right, items.length);
    };
    $("ctc-quiz-reset").onclick = function () {
      form.reset();
      form.querySelectorAll(".ctc-quiz-opt").forEach(function (o) { o.classList.remove("is-correct", "is-wrong"); });
      form.querySelectorAll(".ctc-quiz-fb").forEach(function (f) { f.hidden = true; f.textContent = ""; });
      $("ctc-quiz-score").textContent = "";
    };
  }

  /* -------- Render entire shell -------- */
  function render(preserveScroll) {
    var savedY = preserveScroll ? window.scrollY : 0;
    var T = UI[lang];
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    document.querySelectorAll(".ctc-lang button").forEach(function (b) {
      b.classList.toggle("is-on", b.getAttribute("data-lang") === lang);
    });
    if (!manifest || !D) return;

    var tp = manifest.topic || {};
    var topicName = pick(tp.name);
    $("tb-badge").textContent = String(tp.badge || topicName || "C").slice(0, 2).toUpperCase();
    $("tb-brand").textContent = topicName;
    $("tb-sub").textContent = pick(tp.subtitle);
    $("jump-watch").textContent = T.watch;
    $("jump-lab").textContent = T.lab;
    $("jump-quiz").textContent = T.quiz;
    $("hub-link").textContent = T.hub;
    $("hub-link").href = "index.html?lang=" + lang;

    var list = manifest.lessons || [];
    $("lesson-select").innerHTML = list.map(function (item) {
      return '<option value="' + esc(item.id) + '"' + (item.id === lessonId ? " selected" : "") + ">" +
        esc(item.num + " · " + pick(item.title)) + "</option>";
    }).join("");
    var prev = idx > 0 ? list[idx - 1] : null;
    var next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    var setPager = function (el, item, label) {
      if (item) { el.href = "lesson.html?id=" + encodeURIComponent(item.id) + "&lang=" + lang; el.classList.remove("is-off"); if (label) el.textContent = label; }
      else { el.href = "#"; el.classList.add("is-off"); if (label) el.textContent = label; }
    };
    setPager($("pager-prev"), prev);
    setPager($("pager-next"), next);
    setPager($("foot-prev"), prev, T.prev);
    setPager($("foot-next"), next, T.next);
    $("foot-hub").textContent = T.directory;
    $("foot-hub").href = "index.html?lang=" + lang;

    document.title = (D.num ? D.num + " · " : "") + pick(D.title) + (topicName ? " · " + topicName : "");
    $("hero-num").textContent = D.num || "";
    $("hero-kicker").textContent = pick(D.kicker);
    $("hero-title").textContent = pick(D.title);
    $("hero-goal").textContent = pick(D.goal);
    $("hero-byline").textContent = pick(D.byline);
    $("hero-chips").innerHTML = (D.chips || []).slice(0, 4).map(function (c) {
      return '<span class="ctc-chip"><b>' + esc(pick(c.k)) + "</b>" + esc(pick(c.v)) + "</span>";
    }).join("");

    var orig = $("hero-origin");
    if (D.originUrl) { orig.href = D.originUrl; orig.textContent = T.origin; orig.hidden = false; }
    else orig.hidden = true;

    // Watch zone
    if (D.mode === "native-video" && D.video) {
      $("ctc-player").hidden = false;
      $("ctc-stage-box").hidden = true;
      var audioSel = $("ctc-audio-sel");
      if (D.video.sources && Object.keys(D.video.sources).length > 1) {
        audioSel.innerHTML = Object.keys(D.video.sources).map(function (k) {
          var label = k === "zh" ? T.audioZh : (k === "en" ? T.audioEn : T.audioDef);
          return '<option value="' + esc(k) + '">' + esc(label) + "</option>";
        }).join("");
        audioSel.value = activeAudio;
      }
      renderCapOptions();
      document.querySelector('.ctc-tab[data-tab="chapters"]').textContent = T.chapters;
      document.querySelector('.ctc-tab[data-tab="transcript"]').textContent = T.transcript;
      document.querySelector('.ctc-tab[data-tab="notes"]').textContent = T.notes;
      $("ctc-tr-search").placeholder = T.search;
      $("ctc-side-foot").textContent = T.shortcut;
      $("ctc-chapters").innerHTML = (D.video.chapters || []).map(function (c) {
        return '<button type="button" data-t="' + c.t + '"><time>' + fmt(c.t) + "</time><span>" + esc(pick(c.title)) + "</span></button>";
      }).join("");
      $("ctc-chapters").querySelectorAll("button").forEach(function (b) {
        b.addEventListener("click", function () {
          var v = $("ctc-video"); v.currentTime = Number(b.getAttribute("data-t")) || 0; v.play().catch(function () {});
        });
      });
      var notes = D.video.notes || [];
      $("ctc-notes").innerHTML = notes.length
        ? notes.map(function (n) { return '<p class="ctc-note-item">' + esc(pick(n)) + "</p>"; }).join("")
        : '<p class="ctc-note-item">' + esc(T.noNotes) + "</p>";
      renderTranscript();
      renderCaption();
      syncPlayerLabels();
    } else if (D.stageEmbed && D.stageEmbed.src) {
      $("ctc-player").hidden = true;
      $("ctc-stage-box").hidden = false;
      var sFrame = $("ctc-stage-frame");
      var sUrl = pick(D.stageEmbed.src);
      if (!stageSizer) stageSizer = attachIframeAutoSize(sFrame, D.stageEmbed.embedCss, D.stageEmbed.minH);
      if (sUrl !== stageUrlLoaded) {
        stageUrlLoaded = sUrl;
        sFrame.addEventListener("load", function restore() {
          sFrame.removeEventListener("load", restore);
          broadcastLang(sFrame);
          if (preserveScroll) setTimeout(function () { window.scrollTo(0, savedY); }, 80);
        });
        sFrame.src = sUrl;
      } else {
        broadcastLang(sFrame);
      }
    }

    // Takeaways
    var tkSec = $("ctc-takeaways-sec");
    if (Array.isArray(D.takeaways) && D.takeaways.length) {
      tkSec.hidden = false;
      $("tk-kicker").textContent = T.takeaways;
      $("tk-list").innerHTML = D.takeaways.map(function (x) { return "<li>" + esc(pick(x)) + "</li>"; }).join("");
    } else {
      tkSec.hidden = true;
    }

    // Lab zone (strictly interactive labs)
    var labSec = $("ctc-lab");
    if (D.lab && D.lab.src) {
      labSec.hidden = false; $("jump-lab").hidden = false; $("hero-lab-btn").hidden = false;
      $("hero-lab-btn").textContent = T.jumpLab;
      $("lab-kicker").textContent = T.labKicker;
      $("lab-title").textContent = pick(D.lab.title);
      $("lab-lead").textContent = pick(D.lab.lead);
      var lFrame = $("ctc-lab-frame");
      var lUrl = pick(D.lab.src);
      if (!labSizer) labSizer = attachIframeAutoSize(lFrame, D.lab.embedCss, D.lab.minH || 600);
      if (lUrl !== labUrlLoaded) {
        labUrlLoaded = lUrl;
        lFrame.addEventListener("load", function () { broadcastLang(lFrame); });
        lFrame.src = lUrl;
      } else {
        broadcastLang(lFrame);
      }
    } else {
      labSec.hidden = true; $("jump-lab").hidden = true; $("hero-lab-btn").hidden = true;
    }

    // Quiz zone
    renderQuiz();

    // Footer credits
    $("foot-title").textContent = T.footDone(D);
    var parts = [];
    if (D.author) parts.push(T.author + ": " + D.author);
    if (D.license) parts.push(T.license + ": " + pick(D.license));
    if (D.repoUrl) parts.push('<a href="' + esc(D.repoUrl) + '" target="_blank" rel="noopener">' + esc(T.repo) + " ↗</a>");
    $("foot-credit").innerHTML = parts.join(" · ");
    $("foot-note").textContent = T.footNote;
  }

  /* -------- Wire global controls -------- */
  $("lesson-select").addEventListener("change", function () {
    location.href = "lesson.html?id=" + encodeURIComponent(this.value) + "&lang=" + lang;
  });
  document.querySelectorAll(".ctc-lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-lang");
      if (next !== "zh" && next !== "en" || next === lang) return;
      lang = next;
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      render(true);
    });
  });

  /* -------- Boot -------- */
  Promise.all([
    fetch("data/manifest.json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
  ]).then(function (res) {
    manifest = res[0];
    var list = manifest.lessons || [];
    if (!lessonId && list.length) lessonId = list[0].id;
    idx = list.findIndex(function (x) { return x.id === lessonId; });
    return fetch("data/" + encodeURIComponent(lessonId) + ".json").then(function (r) {
      if (!r.ok) throw new Error(r.status); return r.json();
    });
  }).then(function (lessonJson) {
    D = lessonJson;
    if (D.mode === "native-video" && D.video) setupNativeVideo(D.video);
    render(false);
  }).catch(function () {
    $("hero-title").textContent = "Lesson unavailable";
    $("hero-goal").innerHTML = '<span class="ctc-error">' + esc(UI[lang].loadErr) + "</span>";
  });

  window.CTC_SHELL = {
    toggleFullscreen: toggleFullscreen,
    broadcastLang: broadcastLang,
    lockLandscape: lockLandscape,
    unlockOrientation: unlockOrientation
  };
})();
