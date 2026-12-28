// The one pseudocode listing used by the lesson text, the lab, the films and the slides. Line numbers match the
// `line` field of every trace step produced by domain.extract().
export const PSEUDO = {
  zh: [
    '检查：ID 唯一非空、层名非空、整数 DBU、x0 < x1、y0 < y1',
    'edges ← []；by_layer ← {}；by_shape ← {}',
    'for 每个矩形 s（按输入顺序）：',
    '    w ← x1 − x0；h ← y1 − y0；area ← w · h',
    '    记 bottom：H，(x0, y0) → (x1, y0)，长 w',
    '    记 top：   H，(x0, y1) → (x1, y1)，长 w',
    '    记 left：  V，(x0, y0) → (x0, y1)，长 h',
    '    记 right： V，(x1, y0) → (x1, y1)，长 h',
    '    by_shape[s.id] ← 这 4 条；by_layer[s.layer] 加 1 个形状、4 条边（2 H、2 V）',
    '由记录推出总数与指标；return edges, 分组, 统计',
  ],
  en: [
    'validate: unique nonempty ids, nonempty layers, integer DBU, x0 < x1, y0 < y1',
    'edges ← []; by_layer ← {}; by_shape ← {}',
    'for each rectangle s (in input order):',
    '    w ← x1 − x0; h ← y1 − y0; area ← w · h',
    '    emit bottom: H, (x0, y0) → (x1, y0), length w',
    '    emit top:    H, (x0, y1) → (x1, y1), length w',
    '    emit left:   V, (x0, y0) → (x0, y1), length h',
    '    emit right:  V, (x1, y0) → (x1, y1), length h',
    '    by_shape[s.id] ← these 4; by_layer[s.layer] += 1 shape, 4 edges (2 H, 2 V)',
    'derive totals and metrics from the records; return edges, groups, stats',
  ],
};
/** Plain-language notes for each line (lesson section 03 and slides). */
export const PSEUDO_NOTES = {
  zh: [
    '<b>第 1 行</b>：先检查再提取。宽或高为 0、左右或上下颠倒、小数坐标、缺字段、ID 重复，都<b>报错</b>，不悄悄截断、不调换端点、不把形状挪进芯片。负坐标是允许的。',
    '<b>第 2 行</b>：三个空容器：所有记录的列表、按层的计数、按形状的分组。',
    '<b>第 3 行</b>：一次只看一个矩形，按输入顺序。输出顺序因此可以复现；换输入顺序只改变记录顺序，不改变任何计数。',
    '<b>第 4 行</b>：宽、高都是正整数（第 1 行保证了），面积 = 宽 × 高。',
    '<b>第 5–6 行</b>：两条<b>水平</b>边（y 相同）：底边在 y0，顶边在 y1，都从左到右，长度 = 宽。“水平”是指 y 相等，不是屏幕上的方向。',
    '<b>第 7–8 行</b>：两条<b>竖直</b>边（x 相同）：左边在 x0，右边在 x1，都从下到上，长度 = 高。每条记录都带着主人 ID、层名和是哪一边。',
    '<b>第 9 行</b>：四条记录<b>原样追加</b>，不和别的形状合并：两个矩形共享一条边，也各记一条；M1 和 M2 上坐标相同，也是两条。',
    '<b>第 10 行</b>：形状数、观察到的层数、记录数、H/V 数、面积和、周长和，都从记录和已检查的矩形里数出来，而不是写成 4 × n。',
  ],
  en: [
    '<b>Line 1</b>: validate before extracting. Zero width or height, reversed bounds, fractional coordinates, missing fields and duplicate ids are <b>errors</b>: nothing is truncated, swapped or moved into the chip. Negative coordinates are allowed.',
    '<b>Line 2</b>: three empty containers: the list of all records, per-layer counts and per-shape groups.',
    '<b>Line 3</b>: one rectangle at a time, in input order, so the output order is reproducible; reordering the input reorders the records but changes no count.',
    '<b>Line 4</b>: width and height are positive integers (line 1 made sure); area = width × height.',
    '<b>Lines 5–6</b>: two <b>horizontal</b> edges (equal y): bottom at y0, top at y1, both left to right, length = width. "Horizontal" means equal y, not a direction on the screen.',
    '<b>Lines 7–8</b>: two <b>vertical</b> edges (equal x): left at x0, right at x1, both bottom to top, length = height. Every record carries its owner id, its layer and its side.',
    '<b>Line 9</b>: the four records are <b>appended as they are</b>, never merged with another shape\'s: two rectangles sharing a side still give one record each; equal coordinates on M1 and M2 are still two records.',
    '<b>Line 10</b>: shape count, observed layers, record count, H/V counts, area and perimeter sums are counted from the records and the validated rectangles, not written as 4 × n.',
  ],
};
