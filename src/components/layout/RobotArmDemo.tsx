"use client";
import { pickupPose } from "@/lib/robot-pickup";
import { useRobotPickupMotion } from "./useRobotPickupMotion";
import { RotateCcw } from "lucide-react";
import { RobotArmScene } from "@/components/layout/RoboticsArtwork";

/** Local visual demonstration only; never controls a physical device. */
export function RobotArmDemo() {
  const {progress,replay}=useRobotPickupMotion(620);
  return <div className="robot-arm-demo">
    <div className="robot-arm-demo__artwork" onPointerEnter={event=>{ if(event.pointerType==="mouse"||event.pointerType==="pen") replay(); }}>
      <RobotArmScene pose={pickupPose("dashboard",progress)} />
    </div>
    <button type="button" className="robot-arm-demo__replay" aria-label="Replay illustrative robot arm motion" title="Replay illustration" onClick={replay}>
      <RotateCcw className="size-3.5" aria-hidden="true"/> Replay motion
    </button>
  </div>;
}
