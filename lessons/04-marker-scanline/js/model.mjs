export const SWEEP_SHAPES = [
  { id: "S1", layer: "M1", x0: 1, y0: 1, x1: 4, y1: 5 },
  { id: "S2", layer: "M1", x0: 5, y0: 2, x1: 8, y1: 6 },
  { id: "S3", layer: "M1", x0: 10, y0: 1, x1: 13, y1: 5 },
  { id: "S4", layer: "M1", x0: 14, y0: 2, x1: 15, y1: 6 },
];
export function runSweep(shapes = SWEEP_SHAPES, minSpace = 2, uptoX = 16) {
  const events = [];
  for (const s of shapes) {
    events.push({ x: s.x0, kind: "OPEN", shape: s });
    events.push({ x: s.x1 + minSpace, kind: "CLOSE", shape: s });
  }
  events.sort((a, b) => a.x - b.x || (a.kind === "CLOSE" ? -1 : 1) || a.shape.id.localeCompare(b.shape.id));
  let active = [];
  const markers = [];
  let checks = 0;
  for (const ev of events) {
    if (ev.x > uptoX) break;
    if (ev.kind === "CLOSE") {
      active = active.filter((a) => a.id !== ev.shape.id);
    } else {
      for (const p of active) {
        checks++;
        const gap = ev.shape.x0 - p.x1;
        const loY = Math.max(p.y0, ev.shape.y0), hiY = Math.min(p.y1, ev.shape.y1);
        if (hiY > loY && gap >= 0 && gap < minSpace) {
          markers.push({ rule: "MIN_SPACE", layer: ev.shape.layer, pair: [p.id, ev.shape.id], box: [p.x1, loY, ev.shape.x0, hiY], measured: gap, limit: minSpace });
        }
      }
      active.push(ev.shape);
    }
  }
  return { active, markers, checks, naive: (shapes.length * (shapes.length - 1)) / 2 };
}
