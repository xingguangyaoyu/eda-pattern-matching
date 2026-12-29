export const BASE_SHAPES = [
  { id: "A", layer: "M1", x0: 2, y0: 2, x1: 10, y1: 6 },
  { id: "B", layer: "M1", x0: 11, y0: 2, x1: 15, y1: 5 },
  { id: "C", layer: "M2", x0: 4, y0: 8, x1: 14, y1: 12 },
  { id: "V", layer: "VIA", x0: 5, y0: 3, x1: 7, y1: 5 },
];
export const ABUT_SHAPES = [
  { id: "A", layer: "M1", x0: 0, y0: 0, x1: 4, y1: 3 },
  { id: "B", layer: "M1", x0: 4, y0: 0, x1: 8, y1: 3 },
];
export function extractEdges(shapes) {
  const out = [];
  for (const s of shapes) {
    const { x0, y0, x1, y1 } = s;
    for (const [dir, pos, lo, hi, orient] of [["bottom", y0, x0, x1, "H"], ["top", y1, x0, x1, "H"], ["left", x0, y0, y1, "V"], ["right", x1, y0, y1, "V"]]) {
      out.push({ owner: s.id, layer: s.layer, dir, orient, pos, lo, hi, len: hi - lo });
    }
  }
  return out;
}
export function stats(shapes) {
  const edges = extractEdges(shapes);
  const byLayer = {};
  for (const s of shapes) {
    if (!byLayer[s.layer]) byLayer[s.layer] = { shapes: 0, edges: 0, area: 0 };
    byLayer[s.layer].shapes++; byLayer[s.layer].edges += 4; byLayer[s.layer].area += (s.x1 - s.x0) * (s.y1 - s.y0);
  }
  return { edgeCount: edges.length, hCount: edges.filter((e) => e.orient === "H").length, vCount: edges.filter((e) => e.orient === "V").length, totalLen: edges.reduce((a, b) => a + b.len, 0), byLayer, edges };
}
