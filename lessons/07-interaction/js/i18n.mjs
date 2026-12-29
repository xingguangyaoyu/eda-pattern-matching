export const UI = {
  zh: {
    brand: "Pattern Matching · 第 07 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 07", h1: "多层交互与异层候选对",
    lead: "用「异层」与「严格内点重叠」两条铁律，把 5 个图形的 10 种配对精准筛成 3 对真实跨层交互候选。",
    byline: "统一双语配音 · 候选过滤思路改编自 stephQ-lab",
    facts: [["总配对", "10 对"], ["真实候选", "3 对"], ["排除项", "同层 / 擦边"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "same", label: "排除同层 A–B" }, { key: "touch", label: "排除擦边 A–C" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 跨层交互过滤实验 · CROSS-LAYER PAIRS", labH2: "开关两条过滤铁律，观察误选候选对如何冒出",
    labLead: "关闭「排除同层」会多出 A–B；改为「允许擦边 >=0」会多出 A–C。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与候选对 JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 07", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 07", h1: "Cross-Layer Interaction Candidates",
    lead: "Apply distinct-layer and strict interior overlap rules to prune 10 shape pairs down to the 3 true cross-layer interactions.",
    byline: "Unified bilingual narration · Adapted from stephQ-lab",
    facts: [["All pairs", "10"], ["Valid", "3"], ["Excluded", "same / touch"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "same", label: "Same-layer A–B" }, { key: "touch", label: "Touch-only A–C" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 CROSS-LAYER INTERACTION LAB", labH2: "Toggle Both Filters & Watch False Candidates Appear",
    labLead: "Allowing same-layer leaks A–B; relaxing interior overlap to >= 0 leaks edge-touching A–C.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live candidate JSON",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
