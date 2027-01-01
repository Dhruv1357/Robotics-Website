/** Pure geometry for a decorative SVG pick-and-place sequence. No hardware interface. */
type Point = { x: number; y: number };
type Scene = "public" | "dashboard";
const point = (x: number,y: number): Point => ({x,y});
const distance = (a: Point,b: Point) => Math.hypot(a.x-b.x,a.y-b.y);
const blend = (a: Point,b: Point,t: number) => point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);

export const PICKUP_DURATION = 4400;

export const PICKUP_GEOMETRY = {
  public: {
    base: point(280,309), restElbow: point(186,183), restPivot: point(320,98), lastLink: point(75,66),
    restGrip: point(395,243), wristOffset: 79, tableSurface: 350,
    partBottom: 19, fingertipBottom: 18, pickX: 451, aboveY: 239, liftX: 416, liftY: 220,
  },
  dashboard: {
    base: point(111,140), restElbow: point(93,70), restPivot: point(173,40), lastLink: point(0,0),
    restGrip: point(173,89), wristOffset: 49, tableSurface: 158,
    partBottom: 11, fingertipBottom: 8.5, pickX: 228, aboveY: 91, liftX: 209, liftY: 79,
  },
} as const;

export type PickupPose = {
  base: Point; elbow: Point; pivot: Point; wrist: Point; grip: Point; cargo: Point;
  closed: number; carrying: boolean; phase: string;
};

export function pickupPose(scene: Scene, progress: number): PickupPose {
  const g = PICKUP_GEOMETRY[scene];
  const t = Math.max(0,Math.min(1,progress));
  const pick = point(g.pickX,g.tableSurface-g.partBottom);
  const above = point(g.pickX,g.aboveY);
  const lifted = point(g.liftX,g.liftY);
  const frames = [
    {t:0,p:g.restGrip,c:0,phase:"ready"},
    {t:.20,p:above,c:0,phase:"approach"},
    {t:.34,p:pick,c:0,phase:"descend"},
    {t:.43,p:pick,c:1,phase:"grasp"},
    {t:.60,p:lifted,c:1,phase:"lift"},
    {t:.69,p:above,c:1,phase:"carry"},
    {t:.82,p:pick,c:1,phase:"place"},
    {t:.89,p:pick,c:0,phase:"release"},
    {t:1,p:g.restGrip,c:0,phase:"return"},
  ];
  let before = frames[0]!, after = frames[1]!;
  for (let i=1;i<frames.length;i++) {
    after=frames[i]!;
    before=frames[i-1]!;
    if (t<=after.t) break;
  }
  const u=(t-before.t)/(after.t-before.t);
  // Smoothstep at each stage so gripping and setting down happen at zero velocity.
  const ease=u*u*(3-2*u);
  const grip=blend(before.p,after.p,ease);
  const closed=before.c+(after.c-before.c)*ease;
  const carrying=t>=.43&&t<=.82;
  const cargo=carrying?grip:pick;
  const wrist=point(grip.x,grip.y-g.wristOffset);
  const pivot=point(wrist.x-g.lastLink.x,wrist.y-g.lastLink.y);
  const a=distance(g.base,g.restElbow), b=distance(g.restElbow,g.restPivot);
  const dx=pivot.x-g.base.x,dy=pivot.y-g.base.y;
  const d=Math.hypot(dx,dy);
  const cos=Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d)));
  const angle=Math.atan2(dy,dx)-Math.acos(cos);
  const elbow=point(g.base.x+a*Math.cos(angle),g.base.y+a*Math.sin(angle));
  return {base:g.base,elbow,pivot,wrist,grip,cargo,closed,carrying,phase:t===0||t===1?"ready":after.phase};
}
