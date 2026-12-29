export const REGION_SHAPES = [
  { id: "R1", layer: "M1", x0: 1, y0: 2, x1: 9, y1: 3 },
  { id: "R2", layer: "M1", x0: 1, y0: 5, x1: 3, y1: 7 },
  { id: "R3", layer: "M2", x0: 5, y0: 5, x1: 8, y1: 6 },
];
export function checkWidth(shapes, rules = { M1: 2, M2: 2 }, areaBug = false) {
  return shapes.map((s) => {
    const w = s.x1 - s.x0, h = s.y1 - s.y0, area = w * h;
    const lim = rules[s.layer] ?? 2;
    const metric = areaBug ? area : Math.min(w, h);
    const pass = areaBug ? area >= lim * lim : Math.min(w, h) >= lim;
    return { ...s, w, h, area, lim, metric, pass };
  });
}
