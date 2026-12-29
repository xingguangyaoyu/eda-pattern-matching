export const UI = {
  zh: {
    brand: "Pattern Matching · 第 01 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 01", h1: "边与多边形（边记录提取）",
    lead: "把每个轴对齐矩形拆成底、顶、左、右 4 条带归属与层名的边记录，重点看清共享边为何绝不合并。",
    byline: "统一双语配音 · 讲解思路改编自 Su3037 (Lab 02, MIT)",
    facts: [["核心", "4 边记录/矩形"], ["反例", "紧贴双块 = 8 条"], ["字段", "归属/层/方向/区间"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "fields", label: "完整字段结构" }, { key: "shared", label: "共享边 8 条反例" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 边记录提取实验 · EDGE EXTRACTOR", labH2: "切换 4 图形与紧贴双矩形，按层筛选边记录",
    labLead: "对比标准多层场景与共享边界反例，确认每条边记录都完整保留归属与起止区间。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与边记录 JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 01", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 01", h1: "Edges & Polygons (Edge Records)",
    lead: "Split every axis-aligned rectangle into 4 owner/layer-tagged edge records and see why touching edges are never merged.",
    byline: "Unified bilingual narration · Adapted from Su3037 (Lab 02, MIT)",
    facts: [["Core", "4 records/shape"], ["Trap", "abutting = 8"], ["Fields", "owner/layer/dir/span"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "fields", label: "Record fields" }, { key: "shared", label: "8-edge counterexample" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 EDGE EXTRACTOR LAB", labH2: "Toggle 4-Shape vs Abutting Pair & Filter Layers",
    labLead: "Compare multi-layer extraction against the shared-edge counterexample and inspect real JSON records.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live JSON records",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
