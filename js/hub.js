/* Generic topic hub controller driven by data/manifest.json (zero hardcode). */
(function () {
  "use strict";

  var LANG_KEY = window.CTC_LANG_KEY || "ctc-lang";
  var lang = "zh";
  try {
    var p = new URLSearchParams(location.search).get("lang");
    if (p === "zh" || p === "en") lang = p;
    else if (localStorage.getItem(LANG_KEY) === "en") lang = "en";
  } catch (e) {}

  var UI = {
    zh: {
      lessons: "课程", about: "关于", listTitle: "课程列表",
      listNote: "按建议顺序学习。每门课使用同一套讲解、实验与自测布局，右上角可随时切换中英文。",
      enter: "进入课程 →", author: "作者", duration: "时长", langs: "语言", license: "许可",
      roadmap: "学习路线", usage: "使用方式", credits: "署名与许可",
      foot: "各课影片、文字与实验版权归原作者所有，详见每课页尾署名。",
      loadErr: "无法加载 data/manifest.json，请通过本地 HTTP 服务打开。"
    },
    en: {
      lessons: "Lessons", about: "About", listTitle: "Lesson index",
      listNote: "Follow in order. Every lesson shares the same Watch, Lab and Quiz layout with live language switching.",
      enter: "Open lesson →", author: "Author", duration: "Length", langs: "Language", license: "License",
      roadmap: "Roadmap", usage: "How to use", credits: "Credits & license",
      foot: "Films, texts and labs remain with their original authors; see each lesson footer.",
      loadErr: "Could not load data/manifest.json. Serve this folder over local HTTP."
    }
  };

  function pick(v) {
    if (v && typeof v === "object") return v[lang] || v.zh || v.en || "";
    return v == null ? "" : String(v);
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }

  var data = null;

  function render() {
    var T = UI[lang];
    document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
    document.querySelectorAll(".ctc-lang button").forEach(function (b) {
      b.classList.toggle("is-on", b.getAttribute("data-lang") === lang);
    });
    if (!data) return;

    var tp = data.topic || {};
    var name = pick(tp.name);
    document.title = name || "Course Topic";
    $("hub-badge").textContent = String(tp.badge || (name || "C")).slice(0, 2).toUpperCase();
    $("hub-brand").textContent = name;
    $("hub-sub").textContent = pick(tp.subtitle);
    $("hub-nav-lessons").textContent = T.lessons;
    $("hub-nav-about").textContent = T.about;
    $("hub-eyebrow").textContent = pick(tp.eyebrow);
    $("hub-title").textContent = name;
    $("hub-lead").textContent = pick(tp.lead);

    var origin = $("hub-origin");
    if (tp.originUrl) {
      origin.href = tp.originUrl;
      origin.textContent = pick(tp.originLabel) || "Source ↗";
      origin.hidden = false;
    } else {
      origin.hidden = true;
    }

    $("hub-stats").innerHTML = (tp.stats || []).map(function (s) {
      return '<span class="ctc-stat"><b>' + esc(s.v) + "</b> " + esc(pick(s.k)) + "</span>";
    }).join("");

    $("hub-list-title").textContent = T.listTitle;
    $("hub-list-note").textContent = T.listNote;

    $("hub-grid").innerHTML = (data.lessons || []).map(function (item) {
      var tags = (item.tags || []).slice(0, 3).map(function (tg) {
        return '<span class="ctc-card-tag">' + esc(pick(tg)) + "</span>";
      }).join("");
      var subTitle = item.title && typeof item.title === "object"
        ? (lang === "zh" ? item.title.en : item.title.zh)
        : "";
      var meta = [];
      if (item.author) meta.push("<span><b>" + esc(T.author) + "</b> " + esc(item.author) + "</span>");
      if (item.duration) meta.push("<span><b>" + esc(T.duration) + "</b> " + esc(pick(item.duration)) + "</span>");
      if (item.langs) meta.push("<span><b>" + esc(T.langs) + "</b> " + esc(pick(item.langs)) + "</span>");
      return (
        '<a class="ctc-card-link" href="lesson.html?id=' + encodeURIComponent(item.id) + "&lang=" + lang + '">' +
          '<div class="ctc-card-top"><span class="ctc-num-pill">' + esc(item.num) + "</span>" + tags + "</div>" +
          "<h3>" + esc(pick(item.title)) + "</h3>" +
          (subTitle ? '<p class="ctc-card-sub">' + esc(subTitle) + "</p>" : "") +
          '<p class="ctc-card-sum">' + esc(pick(item.summary)) + "</p>" +
          '<div class="ctc-card-meta">' + meta.join("") + "</div>" +
          '<div class="ctc-card-foot">' +
            '<span class="ctc-card-lic">' + esc(pick(item.license)) + "</span>" +
            '<span class="ctc-card-go">' + esc(T.enter) + "</span>" +
          "</div>" +
        "</a>"
      );
    }).join("");

    var ab = tp.about || {};
    var cols = [];
    if (ab.roadmap) cols.push({ t: T.roadmap, b: pick(ab.roadmap) });
    if (ab.usage) cols.push({ t: T.usage, b: pick(ab.usage) });
    if (ab.credits) cols.push({ t: T.credits, b: pick(ab.credits) });
    $("hub-about").innerHTML = cols.map(function (c) {
      return '<article class="ctc-about-card"><h3>' + esc(c.t) + "</h3><p>" + esc(c.b) + "</p></article>";
    }).join("");

    $("hub-foot").textContent = T.foot;
  }

  document.querySelectorAll(".ctc-lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-lang");
      if (next !== "zh" && next !== "en") return;
      lang = next;
      try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
      render();
    });
  });

  fetch("data/manifest.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (json) { data = json; render(); })
    .catch(function () {
      $("hub-grid").innerHTML = '<p class="ctc-error">' + esc(UI[lang].loadErr) + "</p>";
    });
})();
