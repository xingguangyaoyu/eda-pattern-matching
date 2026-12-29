export const VIA_BOX = { id: "V", layer: "VIA", x0: 5, y0: 3, x1: 7, y1: 5 };
export const M1_BOX = { id: "A", layer: "M1", x0: 2, y0: 2, x1: 10, y1: 6 };
export const M2_PRESETS = {
  bad: { id: "C", layer: "M2", x0: 4, y0: 8, x1: 14, y1: 12 },
  flush: { id: "C", layer: "M2", x0: 4, y0: 3, x1: 14, y1: 7 },
  fixed: { id: "C", layer: "M2", x0: 4, y0: 2, x1: 14, y1: 6 },
};
export function margins(metal, via = VIA_BOX) {
  const L = via.x0 - metal.x0, R = metal.x1 - via.x1, B = via.y0 - metal.y0, T = metal.y1 - via.y1;
  return { L, R, B, T, min: Math.min(L, R, B, T) };
}
export function checkEnclosure(m1 = M1_BOX, m2 = M2_PRESETS.bad, req = 1, via = VIA_BOX) {
  const r1 = margins(m1, via), r2 = margins(m2, via);
  const m1Pass = r1.min >= req, m2Pass = r2.min >= req;
  return { req, m1: r1, m2: r2, m1Pass, m2Pass, pass: m1Pass && m2Pass };
}
