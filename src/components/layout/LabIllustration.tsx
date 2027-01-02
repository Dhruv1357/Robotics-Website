"use client";

import { usePathname } from "next/navigation";
import { PICKUP_GEOMETRY, pickupPose } from "@/lib/robot-pickup";
import { useIllustrationMotion } from "./useIllustrationMotion";

/** Decorative, original technical illustration; never presents fabricated inventory data. */
export function LabIllustration({ id = "lab" }: { id?: string }) {
  const pathname=usePathname();
  return <LabIllustrationScene key={pathname ?? id} id={id}/>;
}

function LabIllustrationScene({id}:{id:string}) {
  const {progress,replay}=useIllustrationMotion(900);
  const pose=pickupPose("public",progress);
  const segment=(a: {x:number;y:number},b: {x:number;y:number})=>`M${a.x} ${a.y} ${b.x} ${b.y}`;
  const ref = (suffix: string) => `url(#${id}-${suffix})`;

  const link = (d: string) => (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke="var(--arm-outline)" strokeWidth="47" />
      <path d={d} stroke="var(--arm-metal)" strokeWidth="43" />
      <path d={d} stroke="var(--arm-inset)" strokeWidth="25" />
      <path d={d} stroke="var(--arm-detail)" strokeWidth="2" strokeDasharray="8 8" />
    </g>
  );
  const joint = (x: number, y: number, r: number) => (
    <g>
      <circle cx={x} cy={y} r={r} fill="var(--arm-metal)" stroke="var(--arm-outline)" strokeWidth="1.5" />
      <circle cx={x} cy={y} r={r-6} fill="var(--arm-inset)" stroke="var(--arm-outline)" strokeWidth="1.2" />
      <circle cx={x} cy={y} r={r-12} stroke="var(--arm-detail)" strokeDasharray="13 5" strokeWidth="1.7" />
      <circle cx={x} cy={y} r={Math.max(3,r-17)} fill="var(--arm-joint)" stroke="var(--arm-outline)" />
    </g>
  );

  return (
    <div className="lab-illustration" aria-hidden="true" onPointerEnter={event=>{ if(event.pointerType==="mouse"||event.pointerType==="pen") replay(); }}>
      <svg viewBox="0 0 560 420" fill="none" className="lab-illustration__svg" focusable="false">
        <defs>
          <pattern id={`${id}-grid`} width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M26 0H0V26" stroke="var(--accent)" strokeOpacity=".13" strokeWidth=".8" />
          </pattern>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor="var(--accent)" stopOpacity=".10" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect x="1" y="1" width="558" height="418" rx="24" fill={ref("grid")} />
        <ellipse cx="283" cy="210" rx="256" ry="198" fill={ref("halo")} />
        <g stroke="var(--accent)" strokeOpacity=".23">
          <circle cx="278" cy="198" r="154" strokeDasharray="3 9" />
          <circle cx="278" cy="198" r="127" />
          <path d="M278 31v14m0 305v14M111 198h14m306 0h14" strokeWidth="2" />
          <path d="M38 55h20m-20 0v20M522 55h-20m20 0v20M38 365h20m-20 0v-20m484 20h-20m20 0v-20" strokeWidth="1.5" />
        </g>
        <g stroke="var(--accent)" strokeOpacity=".32" strokeWidth="1.2">
          <path d="M52 130h55l33 33h34M430 108h56l28-28M52 280h55l34-32M441 275h43l30 30" />
          <circle cx="52" cy="130" r="3" /><circle cx="514" cy="80" r="3" /><circle cx="52" cy="280" r="3" /><circle cx="514" cy="305" r="3" />
        </g>
        {/* One continuous industrial bench supports both the arm and the part. */}
        <g className="robot-shared-bench" data-workbench="shared" data-contact-y={PICKUP_GEOMETRY.public.tableSurface} stroke="var(--arm-outline)" strokeWidth="1.5" strokeLinejoin="round">
          <ellipse cx="308" cy="381" rx="199" ry="8" fill="var(--arm-shadow)" stroke="none" />
          <path d="M135 364v17h12v-17m343 0v17h12v-17" fill="var(--arm-table-front)" />
          <path d="M99 337H493l24 21H122z" fill="var(--arm-table-top)" />
          <path d="M122 358h395v10H122zM99 337l23 21v10l-23-21z" fill="var(--arm-table-front)" />
          <path d="M141 363h357M118 342h68m193 0h107" stroke="var(--arm-detail)" strokeOpacity=".6" />
          <path d="M429 350h44" stroke="var(--arm-outline)" strokeDasharray="3 3" strokeOpacity=".65"/>
        </g>
        {/* The mounted robot base ends exactly at the same tabletop contact plane. */}
        <rect x="196" y="316" width="168" height="34" rx="10" fill="var(--arm-metal)" stroke="var(--arm-outline)" strokeWidth="1.5" />
        <rect x="219" y="307" width="122" height="16" rx="8" fill="var(--arm-inset)" stroke="var(--arm-outline)" strokeWidth="1.4" />
        <path d="M216 340h35m58 0h35" stroke="var(--arm-detail)" strokeWidth="2" strokeLinecap="round" />
        <circle cx="208" cy="340" r="2.5" fill="var(--arm-outline)" /><circle cx="352" cy="340" r="2.5" fill="var(--arm-outline)" />
        <g className="lab-arm-cycle" data-phase={pose.phase} data-carrying={pose.carrying}>
          <g className="lab-arm-shoulder">{link(segment(pose.base,pose.elbow))}</g>
          <g className="lab-arm-elbow">{link(segment(pose.elbow,pose.pivot))}</g>
          <g className="lab-arm-wrist">{link(segment(pose.pivot,pose.wrist))}</g>
          {joint(pose.base.x,pose.base.y,31)}
          {joint(pose.elbow.x,pose.elbow.y,31)}
          {joint(pose.pivot.x,pose.pivot.y,28)}
          {joint(pose.wrist.x,pose.wrist.y,21)}
          {/* Cargo follows the actual gripper only while held. The bench stays fixed. */}
          <g className="lab-arm-cargo" transform={`translate(${pose.cargo.x} ${pose.cargo.y})`} stroke="var(--arm-cargo-line)" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M-14 -10 0 -17 14 -10v23L0 19l-14-6z" fill="var(--arm-cargo)" />
            <path d="M-14 -10 0 -4 14 -10M0 -4v23" fill="none" />
            <path d="m-9 2 5 2m-5 4 5 2" strokeOpacity=".8"/>
            <circle cx="8" cy="6" r="2" fill="var(--arm-cargo-line)" />
          </g>
          <g className="lab-arm-tool" transform={`translate(${pose.wrist.x-395} ${pose.wrist.y-164})`}>
            <path d="M395 185v29" stroke="var(--arm-outline)" strokeWidth="17" strokeLinecap="round" />
            <path d="M395 188v23" stroke="var(--arm-metal)" strokeWidth="12" strokeLinecap="round" />
            <path d="M395 189v20" stroke="var(--arm-detail)" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="370" y="208" width="50" height="17" rx="5" fill="var(--arm-metal)" stroke="var(--arm-outline)" strokeWidth="1.5" />
            <g className="lab-arm-claw-left" transform={`translate(${-7*(1-pose.closed)} 0)`}><path d="M377 225v30l4 3" stroke="var(--arm-outline)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
            <g className="lab-arm-claw-right" transform={`translate(${7*(1-pose.closed)} 0)`}><path d="M413 225v30l-4 3" stroke="var(--arm-outline)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
          </g>
        </g>
        <g fill="var(--text-muted)" fontSize="10" fontFamily="ui-monospace, monospace" letterSpacing="1.7">
          <text x="42" y="43">LAB / SYSTEMS</text>
          <text x="391" y="43">SCHEMATIC 01</text>
          <text x="42" y="390">ARTICULATED ROBOTICS</text>
        </g>
        <circle cx="514" cy="386" r="4" fill="var(--accent)" />
      </svg>
    </div>
  );
}
