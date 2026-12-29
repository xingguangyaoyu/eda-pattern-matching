export const INT_SHAPES = [
  { id: "A", layer: "M1", x0: 1, y0: 1, x1: 6, y1: 5 },
  { id: "B", layer: "M1", x0: 4, y0: 2, x1: 8, y1: 6 },
  { id: "V", layer: "VIA", x0: 4, y0: 2, x1: 5, y1: 4 },
  { id: "C", layer: "M2", x0: 6, y0: 2, x1: 9, y1: 5 },
  { id: "D", layer: "M2", x0: 10, y0: 1, x1: 12, y1: 4 },
];
export function interactPairs(shapes = INT_SHAPES, excludeSame = true, strict = true) {
  const out = [];
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      const a = shapes[i], b = shapes[j];
      if (excludeSame && a.layer === b.layer) continue;
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      const hit = strict ? (ox > 0 && oy > 0) : (ox >= 0 && oy >= 0);
      if (hit) out.push({ a: a.id, la: a.layer, b: b.id, lb: b.layer, ox, oy, area: Math.max(0, ox) * Math.max(0, oy) });
    }
  }
  return out;
}
