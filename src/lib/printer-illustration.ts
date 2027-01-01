/** Timeline for an illustrative 3D printer, not a physical machine controller. */
export const PRINT_DURATION = 5800;
/** Rows of a robot-head desk ornament, bottom to top. Eye, mouth and antenna
 * are formed by the actual deposited silhouette, not a last-second overlay. */
export const ROBOT_MODEL_LAYERS = [
  [[140,174]], [[145,169]], [[128,186]], [[123,191]],
  [[123,145],[169,191]], [[123,191]],
  [[123,136],[147,167],[178,191]], [[123,136],[147,167],[178,191]],
  [[128,186]], [[151,163]], [[146,168]],
] as const;
export const PRINT_GEOMETRY = { left: 121, right: 193, bedY: 146, layerHeight: 5, layerCount: ROBOT_MODEL_LAYERS.length, parkX: 87, parkY: 82 } as const;
const g = PRINT_GEOMETRY;
const ease = (t: number) => t*t*(3-2*t);
const mix = (a: number, b: number, t: number) => a+(b-a)*t;
const lastY = g.bedY - g.layerCount*g.layerHeight;

export function printerIllustrationPose(progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  const full = Array<number>(g.layerCount).fill(1);
  const empty = Array<number>(g.layerCount).fill(0);
  if (t === 0) return { x:g.parkX, y:g.parkY, layers:empty, phase:"ready" };
  if (t === 1) return { x:g.parkX, y:g.parkY, layers:full, phase:"complete" };
  if (t < .16) {
    const u = ease(t/.16);
    return { x:mix(g.parkX,g.left,u), y:mix(g.parkY,g.bedY-g.layerHeight,u), layers:empty, phase:"approach" };
  }
  if (t < .84) {
    const passes = (t-.16)/.68*g.layerCount;
    const pass = Math.min(g.layerCount-1,Math.floor(passes));
    const u = passes-pass;
    // Deposit on the current pass only where the robot model has material.
    // Lift at the endpoint, then traverse in the opposite direction.
    const travel = ease(Math.min(1,u/.82));
    const lift = pass < g.layerCount-1 ? ease(Math.max(0,(u-.82)/.18)) : 0;
    const leftToRight = pass%2===0;
    return {
      x:mix(leftToRight?g.left:g.right,leftToRight?g.right:g.left,travel),
      y:g.bedY-(pass+1+lift)*g.layerHeight,
      layers:empty.map((_,i)=>i<pass?1:i===pass?travel:0), phase:"printing",
    };
  }
  const u = (t-.84)/.16;
  const up = ease(Math.min(1,u/.44));
  const across = ease(Math.max(0,(u-.44)/.56));
  const endX = g.layerCount%2===0 ? g.left:g.right;
  return { x:mix(endX,g.parkX,across), y:mix(lastY,g.parkY,up), layers:full, phase:"return" };
}

/** Only reveal model segments the nozzle has already traversed on this row. */
export function printedSegments(index: number, fraction: number) {
  const travel = Math.max(0, Math.min(1, fraction));
  if (travel===0) return [];
  const x = index%2===0 ? mix(g.left,g.right,travel) : mix(g.right,g.left,travel);
  return (ROBOT_MODEL_LAYERS[index]??[]).flatMap(([left,right])=>{
    const a=index%2===0?left:Math.max(left,x);
    const b=index%2===0?Math.min(right,x):right;
    return b>a?[{x:a,width:b-a}]:[];
  });
}
