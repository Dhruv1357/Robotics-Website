/** Original illustrative technical details; never represent actual inventory records. */
export type EquipmentSchematicKind = "controller" | "storage" | "identity";

export function EquipmentSchematic({ kind }: { kind: EquipmentSchematicKind }) {
  return (
    <svg viewBox="0 0 148 78" fill="none" aria-hidden="true" focusable="false" className="lab-feature-schematic">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 14h12l9 9m-21 39h15l6-6m108-42h-12l-9 9m21 39h-15l-6-6" strokeOpacity=".36" strokeWidth="1.1" />
        <circle cx="4" cy="14" r="1.8" fill="currentColor" fillOpacity=".5" />
        <circle cx="4" cy="62" r="1.8" fill="currentColor" fillOpacity=".5" />
        <circle cx="133" cy="14" r="1.8" fill="currentColor" fillOpacity=".5" />
        <circle cx="133" cy="62" r="1.8" fill="currentColor" fillOpacity=".5" />
        {kind === "controller" ? (
          <>
            <rect x="25" y="10" width="98" height="58" rx="8" fill="currentColor" fillOpacity=".055" strokeOpacity=".55" />
            <rect x="53" y="23" width="42" height="32" rx="5" fill="currentColor" fillOpacity=".13" strokeWidth="1.6" />
            <rect x="62" y="30" width="24" height="18" rx="2" strokeOpacity=".8" />
            {[57, 65, 73, 81, 89].map(x => <path key={x} d={`M${x} 23v-7m0 39v7`} strokeOpacity=".8" />)}
            {[28, 36, 44, 52].map(y => <path key={y} d={`M53 ${y}h-12m54 0h12`} strokeOpacity=".8" />)}
            <path d="M33 19h10v4M33 60h10v-4M115 19h-10v4M115 60h-10v-4" strokeOpacity=".55" />
            {[ [32,17], [116,17], [32,61], [116,61] ].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" strokeOpacity=".65" />)}
          </>
        ) : kind === "storage" ? (
          <>
            <path d="M29 23 74 9l45 14v38L74 75 29 61z" fill="currentColor" fillOpacity=".05" strokeOpacity=".75" />
            <path d="m29 23 45 15 45-15M74 38v37M35 40l32 10m13 0 32-10M35 55l32 10m13 0 32-10" strokeOpacity=".65" />
            <path d="m48 35 12 4m28 0 12-4M48 50l12 4m28 0 12-4" strokeWidth="2.5" />
            <path d="m74 9 22 7-45 15-22-8Z" strokeOpacity=".38" />
            <circle cx="31" cy="63" r="2" fill="currentColor" />
          </>
        ) : (
          <>
            <rect x="27" y="17" width="94" height="52" rx="7" fill="currentColor" fillOpacity=".05" strokeOpacity=".65" />
            <rect x="36" y="25" width="28" height="35" rx="4" fill="currentColor" fillOpacity=".1" strokeOpacity=".55" />
            <circle cx="50" cy="36" r="5" strokeOpacity=".9" />
            <path d="M41 52c0-10 18-10 18 0" strokeOpacity=".9" />
            <path d="M74 34h16M74 41h13M74 48h8" strokeOpacity=".55" />
            <path d="M99 9l21 8v22c0 13-11 20-21 25-10-5-21-12-21-25V17z" fill="currentColor" fillOpacity=".14" strokeWidth="1.5" />
            <path d="m90 34 6 6 13-14" strokeWidth="2.1" />
          </>
        )}
      </g>
    </svg>
  );
}
