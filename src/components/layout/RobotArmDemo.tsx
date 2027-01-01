"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { RobotArmScene } from "@/components/layout/RoboticsArtwork";

/** Local visual demonstration only; never controls a physical device. */
export function RobotArmDemo() {
  const [cycle, setCycle] = useState(0);
  return <div className="robot-arm-demo">
    <div className="robot-arm-demo__artwork" data-replay={cycle > 0 ? "true" : undefined} onPointerEnter={event => { if (event.pointerType !== "mouse" && event.pointerType !== "pen") return; const joint = event.currentTarget.querySelector(".robot-arm-scene__shoulder"); if (joint?.getAnimations().some(animation => animation.playState === "running" && !animation.pending)) return; setCycle(value => value + 1); }}>
      <RobotArmScene key={cycle} />
    </div>
    <button type="button" className="robot-arm-demo__replay" aria-label="Replay illustrative robot arm motion" title="Replay illustration" onClick={() => setCycle(value => value + 1)}>
      <RotateCcw className="size-3.5" aria-hidden="true"/> Replay motion
    </button>
  </div>;
}
