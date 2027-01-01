"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

export type RobotOperationKind = "transfer" | "verify" | "asset" | "adjust";
const eventName = "robotics-lab:operation-saved";
const messages: Record<RobotOperationKind, { title: string; detail: string }> = {
  transfer: { title: "Transfer recorded", detail: "Box counts and inventory history updated." },
  verify: { title: "Verification recorded", detail: "Your physical count is saved." },
  asset: { title: "Asset record saved", detail: "The asset and its history are updated." },
  adjust: { title: "Stock count saved", detail: "Verified stock and history are updated." },
};

/** Call only after an actual successful server response. Never delays the operation. */
export function showRobotOperationFeedback(kind: RobotOperationKind) {
  window.dispatchEvent(new CustomEvent<RobotOperationKind>(eventName, { detail: kind }));
}

export function RobotActionIllustration({ kind }: { kind: RobotOperationKind }) {
  return <svg className="robot-operation-art" data-operation={kind} viewBox="0 0 174 78" fill="none" aria-hidden="true" focusable="false">
    <g stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 67h158M11 72h152M12 12v-5h5m140 0h5v5" strokeOpacity=".25"/>
      {kind === "transfer" ? <>
        {/* Both landing positions are on the same bench that supports the rail. */}
        <g className="robot-shared-bench" data-workbench="shared" stroke="var(--arm-outline)" strokeLinejoin="round">
          <path d="M8 59h155l6 5H14z" fill="var(--arm-table-top)"/>
          <path d="M14 64h155v4H14zM8 59l6 5v4l-6-5zM19 68v5h4v-5m136 0v5h4v-5" fill="var(--arm-table-front)"/>
          <path d="M15 60V20h144v40" strokeWidth="3" fill="none"/>
          <path d="M22 25h131" strokeDasharray="3 4" strokeOpacity=".55"/>
          <path d="M29 64h18m93 0h18" strokeDasharray="2 2"/>
        </g>
        <g className="robot-operation-art__package" transform="translate(111 0)">
          <path d="M31 49 38 45l7 4v11l-7 4-7-4z" fill="var(--bg-surface)" />
          <path d="M31 49l7 4 7-4m-7 4v11"/>
        </g>
        <g className="robot-operation-art__carriage" transform="translate(111 0)">
          <rect x="27" y="14" width="22" height="15" rx="3" fill="var(--bg-surface)" strokeWidth="1.7"/>
          <circle cx="33" cy="18" r="2" fill="currentColor"/><circle cx="43" cy="18" r="2" fill="currentColor"/>
          <path d="M38 29v15" strokeOpacity=".35" strokeDasharray="2 2"/>
          <g className="robot-operation-art__hoist" transform="translate(0 -12)">
            <path d="M38 44v-15" strokeWidth="2.4"/>
            <rect x="28" y="42" width="20" height="5" rx="2" fill="var(--bg-elevated)"/>
            <path d="M28 47v10l3 2m17-12v10l-3 2" strokeWidth="1.8"/>
          </g>
        </g>
        <path className="robot-operation-art__complete" d="m143 30 4 4 8-10" stroke="var(--success)" strokeWidth="2.4"/>
      </> : <>
        <rect x="45" y="14" width="85" height="53" rx="7" fill="var(--bg-elevated)"/>
        {kind === "asset" ? <>
          <rect x="59" y="24" width="57" height="33" rx="3" fill="var(--bg-canvas)"/>
          {[65,70,74,81,86,94,98,105,110].map((x,i)=><path key={x} d={`M${x} 29v22`} strokeWidth={i%3===0?2.4:1.1} strokeOpacity=".8"/>)}
        </> : <>
          <rect x="67" y="28" width="40" height="25" rx="4" fill="var(--bg-surface)"/>
          <path d="M67 36H56m11 9H56m51-9h12m-12 9h12M74 28v-7m8 7v-7m10 7v-7m8 7v-7m-26 32v7m8-7v7m10-7v7m8-7v7" strokeOpacity=".7"/>
          <path d="m79 40 6 6 11-12" stroke="var(--success)" strokeWidth="2.3"/>
        </>}
        <g className="robot-operation-art__scan"><path d="M48 10v60" strokeWidth="2.5"/><rect x="44" y="12" width="8" height="55" rx="4" fill="currentColor" fillOpacity=".2" stroke="none"/></g>
        <path className="robot-operation-art__complete" d="M136 38h17m-17 0 5-5m-5 5 5 5M13 38h25" strokeOpacity=".8"/>
      </>}
    </g>
  </svg>;
}

/** The host is outside keyed forms so the real success feedback survives router.refresh(). */
export function RobotOperationFeedbackHost() {
  const [notice, setNotice] = useState<{ kind: RobotOperationKind; sequence: number } | null>(null);
  const sequence = useRef(0);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const clear = () => {
    if (timeout.current) clearTimeout(timeout.current);
    timeout.current = null;
    setNotice(null);
  };
  useEffect(() => {
    function onSaved(event: Event) {
      const kind = (event as CustomEvent<RobotOperationKind>).detail;
      if (!Object.prototype.hasOwnProperty.call(messages, kind)) return;
      if (timeout.current) clearTimeout(timeout.current);
      setNotice({ kind, sequence: ++sequence.current });
      timeout.current = setTimeout(() => { setNotice(null); timeout.current = null; }, 5200);
    }
    window.addEventListener(eventName, onSaved);
    return () => {
      window.removeEventListener(eventName, onSaved);
      if (timeout.current) clearTimeout(timeout.current);
    };
  }, []);
  if (!notice) return null;
  return <div key={notice.sequence} className="robot-operation-feedback">
    <RobotActionIllustration kind={notice.kind}/>
    <div role="status" aria-live="polite" className="min-w-0 flex-1">
      <p className="flex items-center gap-1.5 font-semibold text-foreground"><CheckCircle2 className="size-4 text-success shrink-0" aria-hidden="true"/>{messages[notice.kind].title}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{messages[notice.kind].detail}</p>
    </div>
    <button className="robot-operation-feedback__close" type="button" aria-label="Dismiss operation confirmation" onClick={clear}><X className="size-4" aria-hidden="true"/></button>
  </div>;
}
