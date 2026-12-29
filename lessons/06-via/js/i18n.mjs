export const UI = {
  zh: {
    brand: "Pattern Matching · 第 06 课", navWatch: "01 讲解", navLab: "02 实验", navQuiz: "03 自测",
    eyebrow: "PATTERN MATCHING · LESSON 06", h1: "多层过孔包围（M1 / VIA / M2）",
    lead: "用 2D ↔ 2.5D 叠层透视看清为什么 M1 通过时 M2 仍可能失效，并用四个有符号裕量 (L, R, B, T) 精确判定与修复包围违规。",
    byline: "统一双语配音 · 叠层透视与包围思路改编自 muranfei (Lab 07)",
    facts: [["叠层", "M1 · VIA · M2"], ["指标", "4 有符号裕量"], ["反例", "B = -5 / B = 0"], ["自测", "2 题"]],
    tabChapters: "章节", tabTranscript: "字幕稿", tabNotes: "笔记",
    whatifTitle: "关键反例直达", whatifs: [{ key: "margins", label: "M2 负裕量 (B=-5)" }, { key: "flush", label: "相切边 (B=0) 反例" }, { key: "fix", label: "平移修复 (min=1)" }],
    notePlaceholder: "记下本课笔记…", noteStamp: "插入当前时间戳",
    labKicker: "02 过孔包围实验 · 2D / 2.5D VIA STACK", labH2: "切换 2D 与 2.5D 叠层视角，平移 M2 满足包围阈值",
    labLead: "拖动滑块将 M2 的 C 平移到过孔 V 上方，观察底裕量 B 如何从 -5 → 0 → +1，并尝试把最小阈值提高到 2。",
    labReset: "重置示例", labCodeSum: "查看参考 Python 与实时裕量 JSON",
    quizH2: "03 随堂自测", quizSub: "点击选项即时判分，并可一键回看对应动画章节。"
  },
  en: {
    brand: "Pattern Matching · Lesson 06", navWatch: "01 Watch", navLab: "02 Lab", navQuiz: "03 Quiz",
    eyebrow: "PATTERN MATCHING · LESSON 06", h1: "Multi-Layer Via Enclosure (M1 / VIA / M2)",
    lead: "Toggle 2D and 2.5D stack views to see why M1 can pass while M2 fails, and compute four signed margins (L, R, B, T) to fix every violation.",
    byline: "Unified bilingual narration · Stack view & pedagogy adapted from muranfei (Lab 07)",
    facts: [["Stack", "M1 · VIA · M2"], ["Metric", "4 signed margins"], ["Traps", "B = -5 / B = 0"], ["Quiz", "2 items"]],
    tabChapters: "Chapters", tabTranscript: "Transcript", tabNotes: "Notes",
    whatifTitle: "Jump to moment", whatifs: [{ key: "margins", label: "Negative M2 (B=-5)" }, { key: "flush", label: "Flush edge (B=0)" }, { key: "fix", label: "Fixed shift (min=1)" }],
    notePlaceholder: "Jot down notes…", noteStamp: "Insert timestamp",
    labKicker: "02 VIA ENCLOSURE LAB · 2D / 2.5D", labH2: "Toggle 2D/2.5D Stack & Slide M2 Over the Via",
    labLead: "Shift M2 plate C downward over V and watch bottom margin B go from -5 → 0 → +1, then raise the required margin to 2.",
    labReset: "Reset", labCodeSum: "Inspect reference Python & live margin JSON",
    quizH2: "03 Quick Check", quizSub: "Instant feedback with one-click jump back to the matching scene."
  }
};
