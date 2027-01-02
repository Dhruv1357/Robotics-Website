import { describe,expect,it } from "vitest";
import { PICKUP_GEOMETRY,pickupPose } from "@/lib/robot-pickup";

const distance=(a:{x:number;y:number},b:{x:number;y:number})=>Math.hypot(a.x-b.x,a.y-b.y);
describe("tabletop pickup choreography",()=>{
  for(const scene of ["public","dashboard"] as const){
    const g=PICKUP_GEOMETRY[scene];
    it(`${scene}: keeps the part and claw above the tabletop throughout the cycle`,()=>{
      for(let i=0;i<=1000;i++){
        const pose=pickupPose(scene,i/1000);
        expect(pose.cargo.y+g.partBottom).toBeLessThanOrEqual(g.tableSurface+1e-7);
        expect(pose.grip.y+g.fingertipBottom).toBeLessThanOrEqual(g.tableSurface+1e-7);
        expect(distance(pose.base,pose.elbow)).toBeCloseTo(distance(g.base,g.restElbow),6);
        expect(distance(pose.elbow,pose.pivot)).toBeCloseTo(distance(g.restElbow,g.restPivot),6);
        expect(distance(pose.pivot,pose.wrist)).toBeCloseTo(Math.hypot(g.lastLink.x,g.lastLink.y),6);
      }
    });
    it(`${scene}: only lifts the part once held, lowers it onto the same table before releasing`,()=>{
      const ready=pickupPose(scene,0),grasp=pickupPose(scene,.43),lift=pickupPose(scene,.6),place=pickupPose(scene,.82),released=pickupPose(scene,.89),end=pickupPose(scene,1);
      expect(ready.cargo.y+g.partBottom).toBe(g.tableSurface);
      expect(grasp.closed).toBe(1);expect(grasp.grip).toEqual(grasp.cargo);
      expect(lift.carrying).toBe(true);expect(lift.cargo).toEqual(lift.grip);expect(lift.cargo.y).toBeLessThan(ready.cargo.y-30);
      expect(place.cargo).toEqual(ready.cargo);
      expect(released.closed).toBeCloseTo(0);expect(released.carrying).toBe(false);
      expect(end.cargo).toEqual(ready.cargo);expect(end.grip).toEqual(ready.grip);
    });
  }
});
