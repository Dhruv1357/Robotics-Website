"use client";

import { useState } from "react";

/** Decorative, original technical illustration; never presents fabricated inventory data. */
export function LabIllustration({ id = "lab" }: { id?: string }) {
  const [cycle, setCycle] = useState(0);
  const ref = (suffix: string) => `url(#${id}-${suffix})`;

  const link = (d: string) => (
    <g strokeLinecap="round" strokeLinejoin="round">
      <path d={d} stroke={ref("edge")} strokeWidth="47" />
      <path d={d} stroke={ref("metal")} strokeWidth="43" />
      <path d={d} stroke="var(--bg-surface)" strokeWidth="25" />
      <path d={d} stroke="var(--accent)" strokeOpacity=".55" strokeWidth="2" strokeDasharray="8 8" />
    </g>
  );
  const joint = (x: number, y: number, r: number) => (
    <g>
      <circle cx={x} cy={y} r={r} fill={ref("metal")} stroke={ref("edge")} strokeWidth="1.5" />
      <circle cx={x} cy={y} r={r-6} fill="var(--bg-surface)" stroke="var(--text-muted)" strokeOpacity=".4" strokeWidth="1.2" />
      <circle cx={x} cy={y} r={r-12} stroke="var(--accent)" strokeOpacity=".65" strokeDasharray="13 5" strokeWidth="1.7" />
      <circle cx={x} cy={y} r={Math.max(3,r-17)} fill="var(--accent)" fillOpacity=".18" stroke="var(--accent)" strokeOpacity=".45" />
    </g>
  );

  return (
    <div className="lab-illustration" aria-hidden="true" onPointerEnter={event => { if (event.pointerType !== "mouse" && event.pointerType !== "pen") return; const joint = event.currentTarget.querySelector(".lab-arm-shoulder"); if (joint?.getAnimations().some(animation => animation.playState === "running" && !animation.pending)) return; setCycle(value => value + 1); }}>
      <svg viewBox="0 0 560 420" fill="none" className="lab-illustration__svg" focusable="false">
        <defs>
          <pattern id={`${id}-grid`} width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M26 0H0V26" stroke="var(--accent)" strokeOpacity=".13" strokeWidth=".8" />
          </pattern>
          <radialGradient id={`${id}-halo`}>
            <stop stopColor="var(--accent)" stopOpacity=".20" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}-metal`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--text-muted)" stopOpacity=".85" />
            <stop offset=".18" stopColor="var(--bg-elevated)" />
            <stop offset=".53" stopColor="var(--bg-surface)" />
            <stop offset=".82" stopColor="var(--bg-elevated)" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity=".65" />
          </linearGradient>
          <linearGradient id={`${id}-edge`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="var(--accent)" stopOpacity=".9" />
            <stop offset=".5" stopColor="var(--text-muted)" stopOpacity=".35" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity=".7" />
          </linearGradient>
          <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--bg-elevated)" />
            <stop offset="1" stopColor="var(--bg-surface)" />
          </linearGradient>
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
        {/* Base and work surface. */}
        <ellipse cx="280" cy="350" rx="185" ry="42" fill="var(--bg-canvas)" fillOpacity=".6" stroke="var(--accent)" strokeOpacity=".34" />
        <ellipse cx="280" cy="350" rx="143" ry="27" stroke="var(--accent)" strokeOpacity=".18" strokeDasharray="5 7" />
        <rect x="196" y="316" width="168" height="39" rx="13" fill={ref("base")} stroke={ref("edge")} strokeWidth="1.4" />
        <rect x="219" y="307" width="122" height="16" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" strokeOpacity=".5" />
        <path d="M219 342h39m44 0h39" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeOpacity=".55" />
        {/* Each rigid link pivots at the illustrated joint; the resting artwork is unchanged. */}
        <g key={cycle} className="lab-arm-cycle" data-replay={cycle > 0 ? "true" : undefined}>
          <g className="lab-arm-shoulder" style={{transformOrigin:"280px 309px"}}>
            {link("M280 309 186 183")}
            <g className="lab-arm-elbow" style={{transformOrigin:"186px 183px"}}>
              {link("M186 183 320 98")}
              <g className="lab-arm-wrist" style={{transformOrigin:"320px 98px"}}>
                {link("M320 98 395 164")}
                <g className="lab-arm-tool" style={{transformOrigin:"395px 164px"}}>
        <path d="M395 185v29" stroke="var(--text-muted)" strokeOpacity=".75" strokeWidth="17" strokeLinecap="round" />
        <path d="M395 188v23" stroke="var(--bg-elevated)" strokeWidth="12" strokeLinecap="round" />
        <path d="M395 189v20" stroke="var(--accent)" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
        <rect x="379" y="208" width="32" height="17" rx="5" fill={ref("metal")} stroke="var(--accent)" strokeOpacity=".6" />
        <g className="lab-arm-claw-left" style={{transformOrigin:"383px 225px"}}><path d="M383 225v22l10 10" stroke={ref("edge")} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>
        <g className="lab-arm-claw-right" style={{transformOrigin:"407px 225px"}}><path d="M407 225v22l-10 10" stroke={ref("edge")} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></g>

                  <g className="lab-arm-target" stroke="var(--accent)" strokeOpacity=".55" strokeWidth="1.2">
                    <path d="M395 263v25M381 280h28" strokeDasharray="3 4" />
                    <circle cx="395" cy="280" r="17" strokeDasharray="4 5" />
                  </g>
                </g>
                {joint(395,164,21)}
              </g>
              {joint(320,98,28)}
            </g>
            {joint(186,183,31)}
          </g>
          {joint(280,309,31)}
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
