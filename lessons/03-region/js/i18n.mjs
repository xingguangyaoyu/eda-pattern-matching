export const UI = {
  zh: {
    brand: "Pattern Matching · 第 03 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 03", h1: "单层区域与最小宽度",
    lead: "为什么面积大不代表够宽？用 min(w, h) 捕获细长线违规，并学会按金属层查独立的设计规则表。",
    byline: "统一双语配音 · 讲解思路改编自 Capeur (Lab 04)",
    facts: [["指标", "min(w, h)"], ["误区", "面积法漏检"], ["规则", "按层查表"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "area_trap", label: "面积 8 仍违规" }, { key: "layer", label: "按层 M1=2/M2=1" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 最小宽度实验 · REGION WIDTH", labH2: "对比最短边与错误面积法，按层调节阈值",
    labLead: "切换到「面积法」看看 R1 如何被漏判，再把 M2 最小宽度调到 1 让 R3 单独通过。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与宽度检查 JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 03", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 03", h1: "Single-Layer Region & Min Width",
    lead: "Why large area fails to save a skinny wire — check min(w, h) strictly and look up independent thresholds per metal layer.",
    byline: "Unified bilingual narration · Adapted from Capeur (Lab 04)",
    facts: [["Metric", "min(w, h)"], ["Trap", "Area check"], ["Rules", "Per layer"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "area_trap", label: "Area-8 trap" }, { key: "layer", label: "Per-layer rules" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 REGION WIDTH LAB", labH2: "Compare min(w,h) vs Area Bug & Tune Layer Rules",
    labLead: "Toggle the buggy area check to watch R1 slip through, then lower M2 min_w to 1 so R3 passes independently.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live check JSON",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
