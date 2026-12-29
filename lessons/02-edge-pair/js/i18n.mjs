export const UI = {
  zh: {
    brand: "Pattern Matching · 第 02 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 02", h1: "单层边对与最小间距",
    lead: "承接边记录提取：只配对同层、相对且正投影重叠严格大于 0 的边对，避免对角相错图形产生的误报。",
    byline: "统一双语配音 · 讲解思路改编自 Capeur (Lab 03)",
    facts: [["核心", "相对边对"], ["过滤", "ov_y > 0"], ["反例", "斜向 A–C 误报"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "overlap", label: "A–B 违规 (gap=1)" }, { key: "corner", label: "斜向 A–C 拦截" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 间距边对实验 · FACING EDGE PAIRS", labH2: "调整阈值、移动 B 或关闭重叠过滤观察误报",
    labLead: "尝试关掉 Y 投影重叠检查，亲眼看看斜向 A–C 如何触发虚假间距违规；再把 B 右移 1 格消除真实违规。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与实时边对 JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 02", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 02", h1: "Same-Layer Edge Pairs & Min Space",
    lead: "Building on edge records, pair only same-layer opposite edges with positive projection overlap to prevent diagonal false positives.",
    byline: "Unified bilingual narration · Adapted from Capeur (Lab 03)",
    facts: [["Core", "Facing pairs"], ["Filter", "ov_y > 0"], ["Trap", "diagonal A–C"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "overlap", label: "A–B violation" }, { key: "corner", label: "Diagonal A–C trap" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 FACING EDGE PAIRS LAB", labH2: "Tune min_space, Shift B, or Disable Overlap Filter",
    labLead: "Switch off Y-overlap checking to trigger a false positive on diagonal A–C, then slide B right to clear A–B.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live pairs JSON",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
