import type { ArtVariant } from "@/lib/equipment-art";

/** Vector silhouettes for recognizable device families and illustrative storage arrangements. */
export function RoboticsVariant({ variant }: { variant: ArtVariant }) {
  const body = "var(--bg-elevated)";
  const inset = "var(--bg-canvas)";
  const tint = "var(--bg-surface)";
  const pins = (xs: number[], y: number) => xs.map(x => <rect key={x} x={x} y={y} width="5" height="5" rx="1" fill={inset}/>);
  switch (variant) {
    case "wheel": return <>
      <circle cx="120" cy="64" r="48" fill={body} strokeWidth="4"/>
      <g data-art-motion="spin" style={{transformOrigin:"120px 64px"}}>
        <circle cx="120" cy="64" r="43" strokeDasharray="5 6" strokeWidth="5"/>
        <circle cx="120" cy="64" r="30" fill={inset} strokeWidth="2"/>
        {[0,60,120,180,240,300].map(angle=><path key={angle} d="M120 38v18l-5 8h10l-5-8" transform={`rotate(${angle} 120 64)`} strokeWidth="3"/>)}
        <circle cx="120" cy="64" r="10" fill={tint}/><circle cx="120" cy="64" r="4"/>
      </g>
      <path d="M59 113h122" strokeOpacity=".35" strokeDasharray="6 5"/>
    </>;
    case "led": return <>
      <g data-art-motion="led-halo" data-motion-fx=""><circle cx="120" cy="46" r="40" fill="currentColor" fillOpacity=".12" stroke="none"/><path d="M120 3v12m-38-1 8 10m-23 20h13m78-30-8 10m10 20h13" strokeWidth="3"/></g>
      <path d="M106 73v39m28-39v28" strokeWidth="3.5"/>
      <path d="M94 61V44a26 26 0 0 1 52 0v17z" fill={body}/>
      <path d="M97 59V44a23 23 0 0 1 46 0v15z" data-art-motion="led-light" fill="currentColor" fillOpacity=".12" stroke="none"/>
      <path d="M111 61V47l9-7 9 7v14" strokeOpacity=".65"/>
      <rect x="90" y="61" width="60" height="12" rx="3" fill={tint}/>
      <path d="M112 104h-11m28-10h10" strokeOpacity=".5"/>
    </>;
    case "uno": return <>
      <path d="M52 22h122l14 14v64H52z" fill={body}/>
      <rect x="42" y="37" width="29" height="23" rx="3" fill={tint}/><rect x="45" y="77" width="24" height="17" rx="3" fill={inset}/>
      <rect x="94" y="47" width="65" height="23" rx="3" fill={inset}/><rect x="98" y="50" width="57" height="17" rx="2" fill="currentColor" stroke="none" data-art-motion="chip" data-motion-fx=""/>
      {pins([91,100,109,118,127,136,145,154,163,172],29)}{pins([91,100,109,118,127,136,145,154,163,172],88)}
      <path d="M99 43v4m10-4v4m10-4v4m10-4v4m10-4v4m10-4v4M100 70v10m20-10v10m20-10v10M72 48h15l7 7M70 85h15l9-8" strokeOpacity=".7"/>
      <path d="M72 48h15l7 7m6 15v10m20-10v10m20-10v10M70 85h15l9-8" pathLength="1" strokeWidth="3" data-art-motion="pcb-current" data-motion-fx=""/><rect x="77" y="35" width="12" height="17" rx="3" fill={tint}/><circle className="robotics-art__led" cx="174" cy="74" r="3" fill="currentColor"/>
    </>;
    case "esp32": return <>
      <rect x="85" y="13" width="70" height="102" rx="7" fill={body}/>
      <rect x="96" y="19" width="48" height="29" rx="2" fill={inset}/>
      <path className="robotics-art__trace" d="M101 41V26h9v12h9V26h9v12h9V26" strokeWidth="2.4"/>
      <rect x="99" y="53" width="42" height="33" rx="3" fill={tint}/><path d="M106 60h28m-28 6h18m-18 6h25" opacity=".5"/>
      {[23,33,43,53,63,73,83,93].map(y=><g key={y}><circle cx="91" cy={y} r="2"/><circle cx="149" cy={y} r="2"/></g>)}
      <g data-art-motion="wifi" data-motion-fx="" strokeWidth="2.5"><path d="M62 39q-22 25 0 49m-12-59q-33 35 0 69M178 39q22 25 0 49m12-59q33 35 0 69"/><circle cx="68" cy="64" r="3" fill="currentColor"/><circle cx="172" cy="64" r="3" fill="currentColor"/></g><rect x="106" y="98" width="28" height="17" rx="3" fill={inset}/><circle className="robotics-art__led" cx="138" cy="92" r="3" fill="currentColor"/>
    </>;
    case "driver": return <>
      <rect x="65" y="23" width="110" height="86" rx="5" fill={body}/>
      <rect x="95" y="35" width="50" height="57" rx="3" fill={inset}/>
      {[100,108,116,124,132,140].map(x=><path key={x} d={`M${x} 39v49`} strokeWidth="3"/>)}
      {[51,69,87].flatMap(y=>[74,166].map(x=><rect key={x+"-"+y} x={x-7} y={y-6} width="14" height="12" rx="2" fill={tint}/>))}
      <path d="M81 51h14m-14 18h14m50-18h14m-14 18h14m-14 18h14" strokeWidth="2.6"/>
      {[51,69,87].map((y,i)=><g key={y} data-art-motion="driver-pulse" data-motion-fx="" style={{animationDelay:`${i*140}ms`}}><path d={`M76 ${y}h19m50 0h19`} strokeWidth="4"/><circle cx="166" cy={y} r="4" fill="currentColor"/></g>)}
      <circle className="robotics-art__led" cx="82" cy="35" r="3" fill="currentColor"/>
    </>;
    case "infrared": return <>
      <path d="M85 20h70v88H85z" fill={body}/><circle cx="120" cy="31" r="5" fill={inset}/>
      <rect x="96" y="44" width="48" height="25" rx="3" fill={inset}/><path d="M102 50h36m-36 6h26m-26 6h36" opacity=".6"/>
      <circle cx="106" cy="87" r="8" fill={tint}/><circle cx="134" cy="87" r="8" fill={tint}/>
      <path d="M102 98l-10 16m17-15 2 16m23-16 12 15m-19-15-2 16" opacity=".24"/>
      <g data-art-motion="infrared-beam" data-motion-fx=""><path d="M106 94 87 116h38zM134 94l-18 22h37z" fill="currentColor" fillOpacity=".16"/><path d="M106 94v22m28-22v22" strokeWidth="2.8"/><circle cx="106" cy="87" r="6" fill="currentColor"/></g>
      <path d="M107 20v-8m13 8v-8m13 8v-8"/><circle className="robotics-art__led" cx="146" cy="37" r="3" fill="currentColor"/>
    </>;
    case "servo": return <>
      <path d="M53 57h27v18H53zM160 57h27v18h-27z" fill={tint}/><rect x="77" y="35" width="86" height="69" rx="8" fill={body}/>
      <path d="M83 68h74M83 94h74" opacity=".5"/>
      <g data-art-motion="servo-sweep" style={{transformOrigin:"112px 48px"}}><path d="M64 43h96v10H64zM107 28h10v40h-10z" fill={tint}/><circle cx="112" cy="48" r="11" fill={inset}/><circle cx="112" cy="48" r="4"/></g>
      <path d="M163 82q32 0 32 20m-32-14q25 0 25 20m-25-14q18 0 18 20" strokeOpacity=".7"/>
    </>;
    case "jumper": return <>
      {[0,1,2,3].map(i=><g key={i}><path d={`M${50+i*7} ${31+i*12} C125 ${10+i*7},100 ${120-i*6},${181-i*7} ${30+i*12}`} strokeWidth="3" opacity={.55+i*.15}/><path d={`M${50+i*7} ${31+i*12} C125 ${10+i*7},100 ${120-i*6},${181-i*7} ${30+i*12}`} pathLength="1" strokeWidth="5" data-art-motion="jumper-current" data-motion-fx="" style={{animationDelay:`${i*110}ms`}}/><rect x={44+i*7} y={24+i*12} width="14" height="10" rx="2" fill={body}/><rect x={177-i*7} y={25+i*12} width="16" height="10" rx="2" fill={body}/></g>)}
      <path d="M41 29h-7m20 12h-7m14 12h-7m14 12h-7M193 30h9m-16 12h9m-16 12h9m-16 12h9"/>
    </>;
    case "usb": return <>
      <path d="M71 43C150 4 193 27 184 68S66 123 56 86s94-49 113-17" strokeWidth="5" strokeOpacity=".6"/>
      <path d="M71 43C150 4 193 27 184 68S66 123 56 86s94-49 113-17" pathLength="1" strokeWidth="6" data-art-motion="usb-packets" data-motion-fx=""/>
      <rect x="36" y="32" width="37" height="24" rx="5" fill={body}/><rect x="23" y="36" width="16" height="16" rx="2" fill={tint}/><path d="M27 41h7m-7 6h7"/>
      <rect x="166" y="61" width="30" height="18" rx="5" fill={body}/><rect x="194" y="64" width="19" height="12" rx="5" fill={tint}/><path d="M198 70h10"/>
    </>;
    case "multimeter": return <>
      <rect x="87" y="12" width="66" height="102" rx="10" fill={body}/><rect x="97" y="23" width="46" height="25" rx="4" fill={inset}/>
      <path d="M103 31h10v9h-10zm18 0h10v9h-10z" strokeOpacity=".3"/>
      <g data-art-motion="meter-display" data-motion-fx="" strokeWidth="2.4"><path d="M103 31h10v4h-10v5h10m8-9h10v9h-10zm17 7h2"/></g>
      <g data-art-motion="meter-dial" style={{transformOrigin:"120px 73px"}}><circle cx="120" cy="73" r="17" fill={tint}/><path d="M120 73l8-11" strokeWidth="4"/></g>
      <circle cx="106" cy="101" r="4"/><circle cx="135" cy="101" r="4"/>
      <path className="robotics-art__trace" d="M106 105q-55 25-55-30V40m84 65q54 22 54-28V38" strokeWidth="2.6"/><path d="M51 40V23m138 15V21" strokeWidth="5"/>
    </>;
    case "supply": return <>
      <rect x="41" y="29" width="158" height="77" rx="7" fill={body}/>
      {[51,100].map(x=><g key={x}><rect x={x} y="39" width="42" height="21" rx="3" fill={inset}/><path d={`M${x+7} 50h28`} strokeDasharray="6 3" strokeWidth="2.8" opacity=".35"/><g data-art-motion="supply-display" data-motion-fx="" fill="currentColor" stroke="none">{[0,1,2,3,4].map(i=><rect key={i} x={x+6+i*6} y={54-(i+1)*2.5} width="4" height={(i+1)*2.5}/>)}</g><g data-art-motion="supply-knob" style={{transformOrigin:`${x+21}px 78px`,animationDelay:x===51?"0ms":"140ms"}}><circle cx={x+21} cy="78" r="11" fill={tint}/><path d={`M${x+21} 78l5-7`}/></g></g>)}
      <path d="M151 42h38m-38 7h38m-38 7h38" opacity=".5"/><circle cx="167" cy="78" r="6"/><circle cx="185" cy="78" r="6"/><path d="M50 106v6h15v-6m110 0v6h15v-6"/><circle className="robotics-art__led" cx="151" cy="94" r="3" fill="currentColor"/>
    </>;
    case "cabinet": return <>
      <path d="M62 30l19-13h100v86l-19 12H62z" fill={body}/><path d="M62 30h100l19-13M162 30v85" opacity=".7"/>
      <rect x="71" y="39" width="82" height="65" rx="3" fill={inset}/>
      <path d="M73 69h78M73 91h78" strokeWidth="2"/>{[49,76].map(y=><g key={y}><rect x="79" y={y} width="24" height="14" rx="2" fill={body}/><rect x="120" y={y} width="24" height="14" rx="2" fill={body}/><path d={`M84 ${y+5}h14m27 0h14`}/></g>)}
      <g data-art-motion="cabinet-left" style={{transformOrigin:"71px 72px"}}><rect x="71" y="39" width="40" height="65" rx="3" fill={tint}/><path d="M103 66v13M77 47h27m-27 5h27" strokeWidth="2.5"/></g>
      <g data-art-motion="cabinet-right" style={{transformOrigin:"153px 72px"}}><rect x="116" y="39" width="37" height="65" rx="3" fill={tint}/><path d="M123 66v13m0-32h27m-27 5h27" strokeWidth="2.5"/></g><circle className="robotics-art__led" cx="150" cy="34" r="3" fill="currentColor"/>
    </>;
    case "drawers": return <>
      <path d="M52 29l18-12h121v81l-17 13H52z" fill={body}/><path d="M52 29h122l17-12m-17 12v82"/>
      {[0,1,2].map(i=><g key={i}>{[0,1,2].map(j=><g key={j}><rect x={61+j*37} y={36+i*23} width="32" height="19" rx="2" fill={inset}/><path d={`M${65+j*37} ${40+i*23}h24`} strokeDasharray="3 3"/><g data-art-motion="drawer-slide" style={{animationDelay:`${(i+j)*80}ms`}}><rect x={61+j*37} y={36+i*23} width="32" height="19" rx="2" fill={tint}/><path d={`M${70+j*37} ${47+i*23}h14`} strokeWidth="3"/></g></g>)}</g>)}<circle className="robotics-art__led" cx="183" cy="70" r="3" fill="currentColor"/>
    </>;
    case "motor-rack": return <>
      <path d="M52 19h136v91H52z" fill={body}/><path d="M59 65h122M58 104h123" strokeWidth="3"/>
      {[83,120,157].map(x=><g key={x} data-art-motion="rack-spin" style={{transformOrigin:`${x}px 43px`,animationDelay:`${(x-83)*3}ms`}}><circle cx={x} cy="43" r="15" fill={tint}/><circle cx={x} cy="43" r="7"/><path d={`M${x} 29v28m-14-14h28`} opacity=".55"/></g>)}
      {[67,110,153].map(x=><g key={x}><rect x={x} y="76" width="28" height="23" rx="4" fill={tint}/><circle cx={x+14} cy="87" r="7"/></g>)}<circle className="robotics-art__led" cx="183" cy="109" r="3" fill="currentColor"/>
    </>;
    case "bins": return <>
      {[0,1].flatMap(i=>[0,1].map(j=><g key={i+"-"+j} transform={`translate(${j*68} ${i*45})`}><g data-art-motion="bin-lift" style={{animationDelay:`${(i+j)*140}ms`}}><path d="M50 30l55-9 16 13-8 31H57z" fill={body}/><path d="M50 30l60 11 11-7M110 41l3 24" opacity=".6"/><path d="M72 46h23v8H72z" fill={tint}/><path d="M62 31l18-5 22 5" opacity=".5"/><path d="M68 35h34" strokeWidth="3" strokeDasharray="5 3" /></g></g>))}<circle className="robotics-art__led" cx="179" cy="105" r="3" fill="currentColor"/>
    </>;
    case "instrument-case": return <>
      <rect x="46" y="42" width="148" height="66" rx="8" fill={body}/>
      <g data-art-motion="case-lid" style={{transformOrigin:"120px 42px"}}><path d="M46 43V27q0-8 8-8h132q8 0 8 8v16z" fill={tint}/><path d="M100 19V10h40v9" strokeWidth="5"/></g>
      <path d="M46 63h148M57 97h126M60 70v21m120-21v21" opacity=".6"/><g data-art-motion="case-tools" data-motion-fx=""><rect x="87" y="30" width="66" height="21" rx="5" fill={inset}/><path d="M94 39h30m-30 6h30M138 34v12m-6-6h12" strokeWidth="2.5"/></g><rect x="68" y="54" width="17" height="17" rx="3" fill={inset}/><rect x="155" y="54" width="17" height="17" rx="3" fill={inset}/><circle className="robotics-art__led" cx="120" cy="85" r="4" fill="currentColor"/>
    </>;
    case "repair-shelf": return <>
      <path d="M48 18h144v94H48z" fill={body}/><path d="M53 61h134M53 106h134" strokeWidth="3"/>
      <rect x="66" y="26" width="54" height="30" rx="3" fill={tint}/><path d="M74 36h38m-38 7h22"/><path d="M143 52q-22-27 8-27t18 25" strokeWidth="3"/>
      <g data-art-motion="repair-tool" style={{transformOrigin:"150px 43px"}}><path d="M145 36l11-10 6 6-10 11-17 12-5-5z" fill={tint}/><path d="M157 28l5-5" strokeWidth="3"/></g>
      <path d="M65 73h49v28H65z" fill={tint}/><path d="M69 82h41m-32-9v28m12-28v28"/><rect x="127" y="73" width="52" height="28" rx="3" fill={tint}/><path d="M135 81h36m-36 8h18"/><circle className="robotics-art__led" cx="175" cy="94" r="3" fill="currentColor"/>
    </>;
  }
}
