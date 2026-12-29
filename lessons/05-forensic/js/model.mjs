export const FORENSIC_SHAPES = [
  { id: "A", layer: "M1", x0: 0, y0: 0, x1: 1, y1: 4 },
  { id: "B", layer: "M1", x0: 2, y0: 0, x1: 5, y1: 4 },
  { id: "C", layer: "M1", x0: 8, y0: 0, x1: 10, y1: 4 },
];
export const REPORT_ROWS = [
  { id: "#1", rule: "MIN_WIDTH", target: "A", measured: 1, limit: 2, truth: "VALID" },
  { id: "#2", rule: "MIN_WIDTH", target: "A", measured: 1, limit: 2, truth: "DUPLICATE" },
  { id: "#3", rule: "MIN_SPACE", target: "B-C", measured: 3, limit: 2, truth: "FALSE_POS" },
];
