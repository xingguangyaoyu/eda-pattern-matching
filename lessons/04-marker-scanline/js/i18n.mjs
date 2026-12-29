export const UI = {
  zh: {
    brand: "Pattern Matching · 第 04 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 04", h1: "扫描线与违规标记（Marker）",
    lead: "补齐关键算法环节：用左到右扫描线与活跃集合把比较次数从 O(n²) 降下来，并输出可审计的规范 Marker。",
    byline: "统一双语配音 · 扫描线思路改编自 FanqinZeng (Lesson 05, MIT)",
    facts: [["加速", "活跃集合"], ["窗口", "x1 + min_space"], ["输出", "规范 Marker"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "sweep", label: "x=10 剔除 S1" }, { key: "marker", label: "规范 Marker 字段" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 扫描线实验 · SWEEP-LINE ACTIVE SET", labH2: "拖动琥珀色扫描线观察活跃集合与 Marker 发射",
    labLead: "从 x=0 推到 16，观察 S1 在 x=6 退场、S1–S2 与 S3–S4 如何仅用 2 次比较捕获全部违规。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与实时 Marker JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 04", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 04", h1: "Sweep-Line Active Set & Markers",
    lead: "Closing the algorithmic gap: sweep a vertical line left to right to prune distant shapes and emit canonical DRC markers.",
    byline: "Unified bilingual narration · Adapted from FanqinZeng (Lesson 05, MIT)",
    facts: [["Engine", "Active set"], ["Close", "x1 + min_space"], ["Output", "Marker tuple"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "sweep", label: "S1 expires at x=10" }, { key: "marker", label: "Marker schema" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 SWEEP-LINE ACTIVE SET LAB", labH2: "Scrub the Amber Sweep Line & Watch Live Markers",
    labLead: "Slide x from 0 to 16 to watch S1 expire at x=6 and verify only 2 checks catch both violations.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live marker JSON",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
