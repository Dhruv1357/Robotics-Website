import { EQUIPMENT_ART_LABEL, VARIANT_LABEL, type ArtVariant, type EquipmentArtKind } from "@/lib/equipment-art";

import { RoboticsVariant } from "./RoboticsVariants";
import { PICKUP_GEOMETRY, pickupPose, type PickupPose } from "@/lib/robot-pickup";

/** Original simplified, generic robotics schematics, not representations of actual models. */
export function RoboticsArtwork({ kind, variant, recordMark, className = "", compact = false, indicator }: {
  kind: EquipmentArtKind; variant?: ArtVariant; recordMark?: string; className?: string; compact?: boolean; indicator?: "verified" | "attention" | "unknown" | "inactive";
}) {
  return <div className={`robotics-art ${compact ? "robotics-art--compact" : ""} ${className}`} data-robotics-kind={kind} data-robotics-variant={variant ?? kind} data-indicator={indicator} aria-hidden="true">
    <svg viewBox="0 0 240 128" fill="none" focusable="false">
      <g stroke="currentColor" strokeWidth="1" opacity=".19">
        <path d="M13 25V13h12M215 13h12v12M13 103v12h12M215 115h12v-12"/>
        <path d="M22 64h196M120 9v110" strokeDasharray="3 5"/>
        <circle cx="120" cy="64" r="54" strokeDasharray="2 6"/>
        <path d="M9 41h28l10 10M9 87h28l10-10m184-36h-28l-10 10m38 36h-28l-10-10"/>
      </g>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.65">
        {variant ? <RoboticsVariant variant={variant}/> : kind === "controller" ? <>
          <rect x="63" y="21" width="114" height="86" rx="9" fill="var(--bg-elevated)"/>
          <rect x="76" y="29" width="88" height="70" rx="4" fill="currentColor" fillOpacity=".07" strokeOpacity=".45"/>
          <rect x="100" y="43" width="40" height="42" rx="5" fill="var(--bg-surface)"/>
          <rect x="109" y="52" width="22" height="24" rx="3" fill="currentColor" fillOpacity=".16"/>
          <rect x="54" y="47" width="18" height="32" rx="3" fill="var(--bg-elevated)"/>
          <path d="M59 54v18m6-18v18M140 53h12l9-9h8M140 74h12l9 9h8M100 53H90l-9-9h-8M100 74H90l-9 9h-8" strokeOpacity=".8"/>
          {[103,111,119,127,135].map(x=><path key={x} d={`M${x} 43v-9m0 51v9`} strokeOpacity=".65"/>)}
          {[75,165].flatMap(x=>[32,96].map(y=><circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill="var(--bg-canvas)" strokeOpacity=".7"/>))}
          <path d="M140 53h12l9-9h8M140 74h12l9 9h8M100 53H90l-9-9h-8M100 74H90l-9 9h-8" pathLength="1" strokeWidth="3" data-art-motion="pcb-current" data-motion-fx=""/><rect x="109" y="52" width="22" height="24" rx="3" fill="currentColor" stroke="none" data-art-motion="chip" data-motion-fx=""/><circle className="robotics-art__led" cx="158" cy="64" r="3" fill="currentColor"/>
        </> : kind === "sensor" ? <>
          <path d="M58 40q0-10 10-10h104q10 0 10 10v48q0 10-10 10H68q-10 0-10-10z" fill="var(--bg-elevated)"/>
          {[89,151].map(x=><g key={x}><circle cx={x} cy="64" r="25" fill="var(--bg-canvas)"/><circle cx={x} cy="64" r="20" fill="currentColor" fillOpacity=".12"/><circle cx={x} cy="64" r="13" strokeDasharray="2 3"/><circle cx={x} cy="64" r="5" fill="currentColor" fillOpacity=".22"/></g>)}
          {[104,114,124,134].map(x=><path key={x} d={`M${x} 98v9`}/>)}
          <g strokeOpacity=".22"><path d="M89 23q31-12 62 0M78 13q42-13 84 0"/><path d="M42 48q-10 16 0 32m156-32q10 16 0 32"/></g>
          {[0,1,2].map(i=><g key={i} data-art-motion="sonar" data-motion-fx="" style={{animationDelay:`${i*185}ms`,transformOrigin:"120px 64px"}} strokeWidth="2.6"><path d="M50 40q-19 24 0 48m140-48q19 24 0 48M89 22q31-12 62 0"/></g>)}
        </> : kind === "motor" ? <>
          <path d="M77 36h76l19 15v33l-19 15H77z" fill="var(--bg-elevated)"/>
          <path d="M83 45h61m-61 9h58m-58 28h58m-58 9h61M160 47v39" strokeOpacity=".5"/>
          <ellipse cx="77" cy="67" rx="22" ry="31" fill="var(--bg-surface)"/>
          <ellipse cx="77" cy="67" rx="13" ry="22" fill="currentColor" fillOpacity=".13"/>
          <path d="M55 62H35v10h20M37 62v10M172 58h19m-19 18h19" strokeWidth="2.4"/>
          <g transform="translate(77 67) scale(.72 1)">
            <g data-art-motion="motor-spin" style={{transformOrigin:"0px 0px"}}><circle r="15" fill="var(--bg-elevated)"/><circle r="7"/><path d="M0-15v8M0 7v8M-15 0h8M7 0h8M-10-10l6 6m8 8 6 6m0-20-6 6m-8 8-6 6" strokeWidth="2.4"/></g>
          </g>
          <path d="M193 58q10 0 10-10m-10 28q10 0 10 10" strokeOpacity=".7"/>
        </> : kind === "instrument" ? <>
          <rect x="49" y="22" width="142" height="85" rx="10" fill="var(--bg-elevated)"/>
          <rect x="61" y="33" width="88" height="54" rx="5" fill="var(--bg-canvas)"/>
          <path d="M69 45h72M69 58h72M69 71h72M80 39v42m16-42v42m16-42v42m16-42v42" strokeOpacity=".17"/>
          <path d="M68 67h12l9-18 14 25 11-21 8 14 19-9" strokeWidth="2" opacity=".32"/>
          <g data-art-motion="scope-wave" data-motion-fx="" strokeWidth="2.6"><path d="M68 63q8-23 16 0t16 0 16 0 16 0l9-10"/></g>
          <path d="M68 67h12l9-18 14 25 11-21 8 14 19-9" pathLength="1" data-art-motion="scope-sweep" data-motion-fx="" strokeWidth="3"/>
          <circle cx="170" cy="49" r="11" fill="currentColor" fillOpacity=".13"/><path d="m170 49 5-6"/>
          <circle cx="170" cy="78" r="6"/><circle cx="158" cy="96" r="3" fill="currentColor"/><circle cx="179" cy="96" r="3"/>
          <path d="M62 107v5h18v-5m80 0v5h18v-5"/>
        </> : kind === "prototype" ? <>
          <rect x="63" y="22" width="114" height="84" rx="7" fill="var(--bg-elevated)"/>
          <path d="M73 32h94m-94 64h94M73 37h94m-94 54h94M70 61h100m-100 6h100" strokeOpacity=".6"/>
          {[79,89,99,109,131,141,151,161].flatMap(x=>[44,51,56,72,79,84].map(y=><circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="currentColor" fillOpacity=".6" stroke="none"/>))}
          <rect x="106" y="46" width="28" height="35" rx="3" fill="var(--bg-surface)"/>
          <path d="M106 51h-9m9 8h-9m9 10h-9m9 8h-9m37-26h9m-9 8h9m-9 10h9m-9 8h9" strokeOpacity=".7"/>
          <path d="M79 44Q91 13 109 44m32 40q16 29 20-13" strokeWidth="2.4" opacity=".5"/>
          <path d="M79 44Q91 13 109 44m32 40q16 29 20-13" strokeWidth="3.5" pathLength="1" data-art-motion="breadboard-flow" data-motion-fx=""/>
          {[79,89,99,131,141,151,161].map((x,i)=><circle key={x} cx={x} cy={i<3?44:79} r="3.5" fill="currentColor" stroke="none" data-art-motion="breadboard-node" data-motion-fx="" style={{animationDelay:`${i*95}ms`}}/>)}
        </> : kind === "power" ? <>
          <rect x="66" y="28" width="108" height="72" rx="10" fill="var(--bg-elevated)"/>
          <path d="M79 47h22m-22 8h22m-22 8h22m-22 8h22m-22 8h22M134 40v48" strokeOpacity=".5"/>
          <path d="M118 39l-15 26h15l-6 24 24-34h-16l6-16z" fill="currentColor" fillOpacity=".25" strokeWidth="1.6" data-art-motion="power-charge"/>
          <g data-art-motion="power-flow" data-motion-fx="" strokeWidth="3" strokeDasharray="6 5"><path d="M41 65h24m110 0h26"/></g>
          <circle cx="155" cy="54" r="6"/><circle className="robotics-art__led" cx="155" cy="77" r="4" fill="currentColor"/>
          <path d="M66 53H54q-14 0-14 12t14 12h12M174 54h12q16 0 16 13t-16 13h-12" strokeWidth="2.4"/>
        </> : kind === "storage" ? <>
          <path d="m57 45 63-24 63 24v52l-63 22-63-22z" fill="var(--bg-elevated)"/>
          <path d="m57 45 63 24 63-24M120 69v50M66 58l45 17m18 0 45-17M66 82l45 17m18 0 45-17" strokeOpacity=".8"/>
          <path d="m80 69 17 7m46 0 17-7M80 92l17 7m46 0 17-7" strokeWidth="3"/>
          <path d="M64 46 120 25l56 21-56 20z" fill="var(--bg-canvas)"/>
          <g data-art-motion="box-lid" style={{transformOrigin:"120px 45px"}}><path d="m57 45 63-24 63 24-63 24z" fill="var(--bg-elevated)"/><path d="m120 21 20 8-63 24-20-8" fill="currentColor" fillOpacity=".1"/>
          <rect x="87" y="40" width="26" height="8" rx="2" transform="rotate(-20 87 40)" fill="currentColor" fillOpacity=".18"/></g>
          <circle className="robotics-art__led" cx="171" cy="93" r="3" fill="currentColor"/>
        </> : <>
          <path d="M72 39 120 20l48 19v51l-48 19-48-19z" fill="var(--bg-elevated)"/>
          <path d="m72 39 48 19 48-19M120 58v51M92 47v-7l28-11 28 11v7" strokeOpacity=".75"/>
          <rect x="89" y="68" width="22" height="19" rx="3" fill="currentColor" fillOpacity=".12" transform="skewY(20)"/>
          <path d="m135 68 20-8m-20 18 20-8m-20 18 20-8"/><g data-art-motion="component-cap" style={{transformOrigin:"120px 38px"}}><path d="M72 39 120 20l48 19-48 19z" fill="var(--bg-elevated)"/><path d="M101 38l19-8 19 8-19 8z" fill="currentColor" fillOpacity=".2"/></g>
        </>}
      </g>
      {!compact && recordMark && <g transform="translate(190 101)" fill="currentColor" opacity=".55">{Array.from(recordMark).slice(-12).map((ch,i)=><rect key={i} x={i*2.5} y={0} width="1.5" height={3+ch.charCodeAt(0)%10}/>)}</g>}
    </svg>
    {!compact && <span className="robotics-art__caption">{variant ? VARIANT_LABEL[variant] : EQUIPMENT_ART_LABEL[kind]} <span>· SCHEMATIC</span></span>}
  </div>;
}

export function RobotArmScene({pose=pickupPose("dashboard",0)}: {pose?: PickupPose} = {}) {
  const segment=(a: {x:number;y:number},b: {x:number;y:number})=>`M${a.x} ${a.y} ${b.x} ${b.y}`;
  return <div className="robot-arm-scene" aria-hidden="true">
    <svg viewBox="0 0 320 190" fill="none" focusable="false">
      <g stroke="currentColor" strokeOpacity=".24" strokeWidth="1">
        <circle cx="152" cy="94" r="76" strokeDasharray="3 6"/><circle cx="152" cy="94" r="61"/>
        <path d="M26 151h268M152 10v158M44 94h250M25 31V18h13m244 0h13v13M25 146v13h13m244 0h13v-13"/>
      </g>
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {/* Shared bench surface, under both the mount and the sample part. */}
        <g className="robot-shared-bench" data-workbench="shared" data-contact-y={PICKUP_GEOMETRY.dashboard.tableSurface} stroke="var(--arm-outline)" strokeWidth="1.4" strokeLinejoin="round">
          <path d="M58 166v11h6v-11m196 0v11h6v-11" fill="var(--arm-table-front)"/>
          <path d="M38 145h230l12 17H50z" fill="var(--arm-table-top)"/>
          <path d="M50 162h230v6H50zM38 145l12 17v6l-12-17z" fill="var(--arm-table-front)"/>
          <path d="M62 165h205" stroke="var(--arm-detail)" strokeOpacity=".6"/>
          <path d="M217 158h22" strokeDasharray="2 2" strokeOpacity=".65"/>
        </g>
        <path d="M63 149h98l8 9H55z" stroke="var(--arm-outline)" strokeWidth="1.6" fill="var(--arm-metal)"/>
        <rect x="83" y="140" width="58" height="13" rx="4" stroke="var(--arm-outline)" fill="var(--arm-inset)" strokeWidth="1.5"/>
        <g className="robot-arm-scene__motion" data-phase={pose.phase} data-carrying={pose.carrying} stroke="var(--arm-outline)">
          <g className="robot-arm-scene__shoulder">
            <path d={segment(pose.base,pose.elbow)} strokeWidth="23"/><path d={segment(pose.base,pose.elbow)} stroke="var(--arm-metal)" strokeWidth="19"/><path d={segment(pose.base,pose.elbow)} stroke="var(--arm-detail)" strokeWidth="1.8" strokeDasharray="4 5"/>
          </g>
          <g className="robot-arm-scene__elbow">
            <path d={segment(pose.elbow,pose.wrist)} strokeWidth="22"/><path d={segment(pose.elbow,pose.wrist)} stroke="var(--arm-metal)" strokeWidth="18"/><path d={segment(pose.elbow,pose.wrist)} strokeWidth="1.6" strokeDasharray="5 5"/>
          </g>
          <circle cx={pose.elbow.x} cy={pose.elbow.y} r="15" fill="var(--arm-inset)" strokeWidth="1.8"/><circle cx={pose.elbow.x} cy={pose.elbow.y} r="9" strokeDasharray="3 4"/>
          <circle cx={pose.wrist.x} cy={pose.wrist.y} r="13" fill="var(--arm-metal)" strokeWidth="1.7"/><circle cx={pose.wrist.x} cy={pose.wrist.y} r="7" strokeDasharray="2 3"/>
          <circle cx="111" cy="140" r="16" fill="var(--arm-metal)" strokeWidth="1.7"/><circle cx="111" cy="140" r="8" strokeDasharray="2 3"/>
          <g className="robot-arm-scene__cargo" transform={`translate(${pose.cargo.x} ${pose.cargo.y})`} stroke="var(--arm-cargo-line)" strokeWidth="1.3" strokeLinejoin="round">
            <path d="M-8 -6 0 -10 8 -6V7L0 11l-8-4z" fill="var(--arm-cargo)"/>
            <path d="M-8 -6 0 -2 8 -6M0 -2v13" fill="none"/>
          </g>
          <g className="robot-arm-scene__tool" transform={`translate(${pose.wrist.x-173} ${pose.wrist.y-40})`}>
            <path d="M173 53v22" strokeWidth="7"/><path d="M173 53v22" stroke="var(--arm-metal)" strokeWidth="4"/>
            <rect x="158" y="72" width="30" height="9" rx="3" fill="var(--arm-inset)" strokeWidth="1.5"/>
            <g className="robot-arm-scene__claw-left" transform={`translate(${-4*(1-pose.closed)} 0)`}><path d="M162 81v13l3 2" strokeWidth="2.5"/></g>
            <g className="robot-arm-scene__claw-right" transform={`translate(${4*(1-pose.closed)} 0)`}><path d="M184 81v13l-3 2" strokeWidth="2.5"/></g>
          </g>
        </g>
        <path d="M34 49h22l13 12M245 31h31l12 12m-35 100h23l12-12" strokeOpacity=".45"/>
        <g className="robot-arm-scene__pulse" fill="currentColor"><circle cx="34" cy="49" r="3"/><circle cx="288" cy="43" r="3"/><circle cx="288" cy="131" r="3"/></g>
      </g>
    </svg>
    <div className="robot-arm-scene__caption"><span>LAB AUTOMATION</span><span>FIG 02 · ILLUSTRATIVE</span></div>
  </div>;
}
