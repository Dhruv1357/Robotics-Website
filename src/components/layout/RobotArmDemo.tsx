"use client";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { RobotArmScene } from "@/components/layout/RoboticsArtwork";

/** Local visual demonstration only; never controls a physical device. */
export function RobotArmDemo() {
  const [cycle, setCycle] = useState(0);
  return <div className="robot-arm-demo">
    <RobotArmScene key={cycle} />
    <button type="button" className="robot-arm-demo__replay" aria-label="Replay illustrative robot arm motion" title="Replay illustration" onClick={() => setCycle(value => value + 1)}>
      <RotateCcw className="size-3.5" aria-hidden="true"/> Replay motion
    </button>
  </div>;
}
