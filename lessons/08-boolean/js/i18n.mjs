export const UI = {
  zh: {
    brand: "Pattern Matching · 第 08 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 08", h1: "分层布尔与 AND-NOT 残差证明",
    lead: "用红斜线残差 area(VIA \\ M) == 0 给出可证明的零缺口覆盖判定，衔接下一课热点匹配的 XOR 相似性。",
    byline: "统一双语配音 · 布尔运算思路改编自 thy031 (Boolean Lab)",
    facts: [["运算", "AND/OR/XOR/DIFF"], ["证明", "V \\ M == 0"], ["示例", "残差 4 → 0"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "residual", label: "红斜线残差 = 4" }, { key: "fix", label: "扩界归零 = 0" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 分层布尔实验 · LAYERED BOOLEANS", labH2: "切换四种布尔运算，拖动 M 右边界让残差归零",
    labLead: "对比 AND、OR、XOR 与 AND-NOT 高亮区域，并把 M.x1 拖到 8 见证红斜线缺陷彻底消失。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与布尔面积 JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 08", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 08", h1: "Layered Booleans & AND-NOT Proof",
    lead: "Prove zero-gap coverage via area(VIA \\ M) == 0 with hatched crimson deficits, bridging straight into D4 hotspot XOR matching.",
    byline: "Unified bilingual narration · Adapted from thy031 (Boolean Lab)",
    facts: [["Ops", "AND/OR/XOR/DIFF"], ["Proof", "V \\ M == 0"], ["Example", "4 → 0"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "residual", label: "Deficit = 4" }, { key: "fix", label: "Zero residual" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 LAYERED BOOLEANS LAB", labH2: "Toggle 4 Boolean Ops & Slide M.x1 to Zero Deficit",
    labLead: "Inspect AND, OR, XOR, and AND-NOT highlights, then drag M.x1 to 8 until the hatched crimson sliver vanishes.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live Boolean JSON",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
