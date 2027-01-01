/** Timeline for an illustrative 3D printer, not a physical machine controller. */
export const PRINT_DURATION = 4800;
export const PRINT_GEOMETRY = { left: 121, right: 193, bedY: 146, layerHeight: 5, layerCount: 6, parkX: 87, parkY: 82 } as const;
const g = PRINT_GEOMETRY;
const ease = (t: number) => t*t*(3-2*t);
const mix = (a: number, b: number, t: number) => a+(b-a)*t;
const lastY = g.bedY - g.layerCount*g.layerHeight;

export function printerIllustrationPose(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  const full = Array<number>(g.layerCount).fill(1);
  const empty = Array<number>(g.layerCount).fill(0);
  if (t === 0 || t === 1) return { x:g.parkX, y:g.parkY, layers:full, partOpacity:1, phase:"ready" };
  if (t < .12) return { x:g.parkX, y:g.parkY, layers:full, partOpacity:1-ease(t/.12), phase:"reset" };
  if (t < .23) {
    const u = ease((t-.12)/.11);
    return { x:mix(g.parkX,g.left,u), y:mix(g.parkY,g.bedY-g.layerHeight,u), layers:empty, partOpacity:1, phase:"approach" };
  }
  if (t < .82) {
    const passes = (t-.23)/.59*g.layerCount;
    const pass = Math.min(g.layerCount-1,Math.floor(passes));
    const u = passes-pass;
    // Deposit this layer on the current sweep, then lift to the next layer
    // while the carriage pauses at that endpoint. Opposite sweeps alternate.
    const travel = ease(Math.min(1,u/.84));
    const lift = pass < g.layerCount-1 ? ease(Math.max(0,(u-.84)/.16)) : 0;
    const leftToRight = pass%2===0;
    return {
      x:mix(leftToRight?g.left:g.right,leftToRight?g.right:g.left,travel),
      y:g.bedY-(pass+1+lift)*g.layerHeight,
      layers:empty.map((_,i)=>i<pass?1:i===pass?travel:0),
      partOpacity:1, phase:"printing",
    };
  }
  // Retract upwards before travelling back to the parking point.
  const u = (t-.82)/.18;
  const up = ease(Math.min(1,u/.44));
  const across = ease(Math.max(0,(u-.44)/.56));
  return { x:mix(g.left,g.parkX,across), y:mix(lastY,g.parkY,up), layers:full, partOpacity:1, phase:"return" };
}
