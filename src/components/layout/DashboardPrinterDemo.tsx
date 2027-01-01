"use client";

import { PRINT_DURATION, PRINT_GEOMETRY, printerIllustrationPose } from "@/lib/printer-illustration";
import { useIllustrationMotion } from "./useIllustrationMotion";

const g = PRINT_GEOMETRY;

/** An original decorative fabrication scene, independent of lab telemetry. */
export function DashboardPrinterScene({ progress = 0 }: { progress?: number }) {
  const pose = printerIllustrationPose(progress);
  return (
    <div className="dashboard-printer" aria-hidden="true" data-illustration="3d-printer" data-phase={pose.phase}>
      <svg viewBox="0 0 320 190" fill="none" focusable="false">
        <g stroke="currentColor" strokeWidth="1" opacity=".24">
          <path d="M19 35v-15h15m252 0h15v15M19 149v15h15m252 0h15v-15M28 96h264M160 12v160" strokeDasharray="3 5"/>
          <circle cx="160" cy="91" r="77" strokeDasharray="2 6"/>
          <path d="M22 56h24l10 11m242 58h-22l-12 12M25 143h21m242-88h12"/>
        </g>
        <g stroke="var(--arm-outline)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          {/* Rigid frame and supported print bed: muted solid steel in both themes. */}
          <path d="M75 31l17-12h151l-17 12z" fill="var(--arm-table-top)"/>
          <path d="M226 31l17-12v130l-17 13z" fill="var(--arm-table-front)"/>
          <rect x="64" y="30" width="169" height="130" rx="5" fill="var(--arm-inset)" fillOpacity=".42"/>
          <path d="M72 35h153v8H72zM72 151h153v9H72z" fill="var(--arm-metal)"/>
          <rect x="72" y="38" width="11" height="117" rx="2" fill="var(--arm-metal)"/>
          <rect x="214" y="38" width="11" height="117" rx="2" fill="var(--arm-metal)"/>
          <path d="M77.5 45v103m142-103v103" stroke="var(--arm-detail)" strokeWidth="1" strokeDasharray="4 4"/>
          <path d="M93 139h105l16 7H103z" fill="var(--arm-table-top)"/>
          <path d="M103 146h111v6H103zm-10-7 10 7v6l-10-7z" fill="var(--arm-table-front)"/>
          <path d="M110 149h95" stroke="var(--arm-detail)" strokeWidth="1"/>
          <path d="M63 159h170v12H63z" fill="var(--arm-metal)"/>
          <path d="M72 171v5h15v-5m122 0v5h15v-5" fill="var(--arm-table-front)"/>
          <path d="M64 165h65m9 0h38" stroke="var(--arm-detail)" strokeWidth="1"/>
          <rect x="187" y="161" width="30" height="7" rx="2" fill="var(--arm-inset)"/>
          <path d="M192 164.5h13m4 0h3" stroke="currentColor" strokeWidth="1.3"/>
          {/* Filament spool, support and curved filament feed. */}
          <path d="M243 40h22v10" stroke="var(--arm-metal)" strokeWidth="5"/>
          <circle cx="264" cy="50" r="19" fill="var(--arm-metal)"/>
          <circle cx="264" cy="50" r="14" fill="var(--arm-inset)" stroke="var(--arm-detail)"/>
          <circle cx="264" cy="50" r="9.5" stroke="var(--arm-detail)" strokeWidth="1.1"/>
          <circle cx="264" cy="50" r="4" fill="var(--arm-metal)"/>
          <path d={`M251 39Q235 7 196 21Q${pose.x} 29 ${pose.x} ${pose.y-34}`} stroke="var(--arm-detail)" strokeWidth="1.6"/>
          {/* Deposited layers alternate direction and never extend below the build bed. */}
          <g data-printed-part="" opacity={pose.partOpacity} strokeLinecap="butt">
            {pose.layers.map((fraction,i)=>{
              const y=g.bedY-(i+.5)*g.layerHeight;
              const start=i%2===0?g.left:g.right;
              const end=start+(i%2===0?1:-1)*(g.right-g.left)*fraction;
              return fraction>0?<g key={i} data-print-layer={i}>
                <path d={`M${start} ${y}H${end}`} stroke="var(--arm-outline)" strokeWidth="5"/>
                <path d={`M${start} ${y}H${end}`} stroke="var(--arm-cargo)" strokeWidth="3.6"/>
              </g>:null;
            })}
          </g>
          {/* Linear rail moves with the carriage; its nozzle stays above the current layer. */}
          <g transform={`translate(0 ${pose.y-29})`}>
            <path d="M77 0h143" stroke="var(--arm-outline)" strokeWidth="10"/>
            <path d="M77 0h143" stroke="var(--arm-metal)" strokeWidth="7"/>
            <path d="M82 0h132" stroke="var(--arm-detail)" strokeWidth="1.2"/>
          </g>
          <g data-printer-head="" transform={`translate(${pose.x} ${pose.y})`}>
            <rect x="-13" y="-36" width="26" height="24" rx="4" fill="var(--arm-metal)"/>
            <rect x="-8" y="-31" width="16" height="13" rx="2" fill="var(--arm-inset)" />
            <circle cx="0" cy="-24.5" r="4.5" stroke="var(--arm-detail)" strokeWidth="1.2"/>
            <path d="M-6-12h12v6L1-1h-2l-5-5z" fill="var(--arm-joint)"/>
            <path d="M-7-33h14" stroke="currentColor" strokeWidth="1.3"/>
          </g>
        </g>
        <g stroke="currentColor" opacity=".6" strokeWidth="1">
          <path d="M28 56h18l9 9m238 60h-18l-10 10" />
          <circle cx="28" cy="56" r="2.5" fill="currentColor"/>
          <circle cx="293" cy="125" r="2.5" fill="currentColor"/>
        </g>
      </svg>
      <div className="dashboard-printer__caption"><span>3D FABRICATION</span><span>FIG 02 · ILLUSTRATIVE</span></div>
    </div>
  );
}

export function DashboardPrinterDemo() {
  const { progress, replay } = useIllustrationMotion(620, PRINT_DURATION);
  return <div className="dashboard-printer-demo" onPointerEnter={event=>{
    if (event.pointerType==="mouse" || event.pointerType==="pen") replay();
  }}>
    <DashboardPrinterScene progress={progress}/>
  </div>;
}
