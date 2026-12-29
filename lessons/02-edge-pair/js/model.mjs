export const BASE_SHAPES = [
  { id: "A", layer: "M1", x0: 2, y0: 2, x1: 6, y1: 6 },
  { id: "B", layer: "M1", x0: 7, y0: 3, x1: 11, y1: 7 },
  { id: "C", layer: "M1", x0: 7, y0: 7, x1: 11, y1: 10 },
];
export function facingPairs(shapes, minSpace = 2, requireOverlap = true) {
  const out = [];
  for (let i = 0; i < shapes.length; i++) {
    for (let j = i + 1; j < shapes.length; j++) {
      const a = shapes[i], b = shapes[j];
      if (a.layer !== b.layer) continue;
      const loY = Math.max(a.y0, b.y0), hiY = Math.min(a.y1, b.y1);
      const ovY = hiY - loY;
      if (requireOverlap && ovY <= 0) continue;
      let gap, gx0, gx1;
      if (b.x0 >= a.x1) { gap = b.x0 - a.x1; gx0 = a.x1; gx1 = b.x0; }
      else if (a.x0 >= b.x1) { gap = a.x0 - b.x1; gx0 = b.x1; gx1 = a.x0; }
      else continue;
      if (gap < minSpace) out.push({ a: a.id, b: b.id, layer: a.layer, gap, ovY, loY, hiY, gx0, gx1, limit: minSpace });
    }
  }
  return out;
}
