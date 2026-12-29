export const VIA = { x0: 4, y0: 3, x1: 8, y1: 7 };
export function boolMetrics(via = VIA, metal = { x0: 2, y0: 2, x1: 7, y1: 8 }) {
  const aV = Math.max(0, via.x1 - via.x0) * Math.max(0, via.y1 - via.y0);
  const aM = Math.max(0, metal.x1 - metal.x0) * Math.max(0, metal.y1 - metal.y0);
  const ix0 = Math.max(via.x0, metal.x0), iy0 = Math.max(via.y0, metal.y0);
  const ix1 = Math.min(via.x1, metal.x1), iy1 = Math.min(via.y1, metal.y1);
  const aAnd = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
  const deficit = aV - aAnd;
  return { via: aV, metal: aM, AND: aAnd, AND_NOT: deficit, OR: aV + aM - aAnd, XOR: deficit + (aM - aAnd), ix0, iy0, ix1, iy1, legal: deficit === 0 };
}
