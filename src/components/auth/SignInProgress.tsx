"use client";

import { createPortal } from "react-dom";
import { useEffect, useRef } from "react";
import { CheckCircle2, Cpu, ShieldCheck } from "lucide-react";
import { completedSignInProgress, verificationProgress } from "@/lib/signin-presentation";

export type SignInProgressState =
  | { stage: "verifying"; startedAt: number }
  | { stage: "opening"; startedAt: number; confirmedAt: number; start: number; duration: number };

/** Original miniature lab rover: the same numeric progress drives its position,
 * the track fill and its wheel rotation. No fake authentication result. */
function Rover() {
  return (
    <svg className="lab-signin-rover" viewBox="0 0 92 56" fill="none" aria-hidden="true">
      <path d="M9 45h74" stroke="currentColor" strokeOpacity=".18" strokeLinecap="round" strokeWidth="2"/>
      <path d="M19 30 23 23h47l9 10v7H13v-6z" fill="var(--bg-elevated)" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M25 24V13q0-3 3-3h24q3 0 3 3v10" fill="var(--bg-surface)" stroke="currentColor" strokeWidth="1.6"/>
      <rect x="30" y="14" width="20" height="6" rx="2" fill="currentColor" fillOpacity=".18" stroke="currentColor" strokeWidth="1"/>
      <circle cx="35" cy="17" r="1.5" fill="currentColor"/><circle cx="45" cy="17" r="1.5" fill="currentColor"/>
      <path d="M39 10V5h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="54" cy="5" r="2.4" fill="currentColor"/>
      <path d="M57 25v-7h12l3 7M20 31h37m-30 4h23" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity=".65"/>
      <path d="M76 30h5l4 3-4 3h-5" fill="currentColor" fillOpacity=".3" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M84 32l5-2m-5 5 5 2" stroke="currentColor" strokeOpacity=".6" strokeLinecap="round"/>
      {[23, 66].map((x) => (
        <g key={x}>
          <circle cx={x} cy="40" r="10.3" fill="var(--bg-canvas)" stroke="currentColor" strokeWidth="1.7"/>
          <g className="lab-signin-rover__wheel">
            <circle cx={x} cy="40" r="6.3" fill="currentColor" fillOpacity=".11" stroke="currentColor" strokeWidth="1.2"/>
            <path d={`M${x-4.5} 40h9M${x} 35.5v9`} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            <circle cx={x} cy="40" r="2.1" fill="currentColor"/>
          </g>
        </g>
      ))}
    </svg>
  );
}

export function SignInProgress({ progress }: { progress: SignInProgressState }) {
  const laneRef = useRef<HTMLDivElement>(null);
  const percentRef = useRef<HTMLElement>(null);
  const courseRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    let lastPercent = -1;
    function tick(now: number) {
      const fraction = progress.stage === "opening"
        ? completedSignInProgress(progress.start, progress.duration, now - progress.confirmedAt)
        : verificationProgress(now - progress.startedAt);
      const percent = Math.floor(fraction * 100 + 1e-8);
      // Update only the moving lane and compositor transforms, not the whole
      // React overlay, and keep fractional motion independent of the integer text.
      const lane = laneRef.current;
      lane?.style.setProperty("--rover-progress", `${fraction * 100}%`);
      lane?.style.setProperty("--rover-fraction", String(fraction));
      lane?.style.setProperty("--rover-wheel-angle", `${fraction * 800}deg`);
      if (percent !== lastPercent) {
        if (percentRef.current) percentRef.current.textContent = `${percent}%`;
        courseRef.current?.setAttribute("aria-valuenow", String(percent));
        lastPercent = percent;
      }
      if (fraction < (progress.stage === "opening" ? 1 : .8)) {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [progress]);

  if (typeof document === "undefined") return null;
  const opening = progress.stage === "opening";

  return createPortal(
    <div className="lab-signin-progress" data-stage={progress.stage}>
      <div className="lab-signin-progress__card">
        <div className="lab-signin-progress__emblem" aria-hidden="true">
          <span className="lab-signin-progress__orbit" />
          <Cpu className="size-8" strokeWidth={1.7} />
          <svg className="lab-signin-progress__traces" viewBox="0 0 160 76" fill="none" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1" strokeLinecap="round">
              <path d="M1 18h20l14 14h14M1 58h20l14-14h14M159 18h-20l-14 14h-14M159 58h-20l-14-14h-14" strokeOpacity=".55" />
              <path d="M18 8v11m124-11v11M18 57v11m124-11v11" strokeOpacity=".25" />
              <circle cx="3" cy="18" r="2" fill="currentColor" /><circle cx="3" cy="58" r="2" fill="currentColor" />
              <circle cx="157" cy="18" r="2" fill="currentColor" /><circle cx="157" cy="58" r="2" fill="currentColor" />
            </g>
          </svg>
          {opening ? <CheckCircle2 className="lab-signin-progress__verified size-5" /> : null}
        </div>
        <p className="text-[10px] font-semibold uppercase tracking-[.24em] text-accent">Lab workspace</p>
        <div role="status" aria-live="polite" aria-atomic="true">
          <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
            {opening ? "Access verified" : "Signing you in"}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {opening ? "Opening your workspace…" : "Verifying your account…"}
          </p>
        </div>
        <div className="lab-signin-progress__readout" aria-hidden="true">
          <span>ROVER / 01</span>
          <strong data-signin-percent ref={percentRef}>0%</strong>
          <span>LAB ACCESS</span>
        </div>
        <div className="lab-signin-progress__course" role="progressbar" aria-label="Sign-in presentation"
          ref={courseRef} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}
          aria-valuetext={opening ? "Account verified. Opening workspace." : "Verifying account"}>
          <div className="lab-signin-progress__lane" ref={laneRef}>
            <div className="lab-signin-progress__rover-position"><Rover /></div>
            <div className="lab-signin-progress__track"><span className="lab-signin-progress__fill" aria-hidden="true" /></div>
          </div>
        </div>
        <div className="mt-5 flex items-center justify-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-4 text-accent" aria-hidden="true" /> Secure workspace
        </div>
      </div>
    </div>,
    document.body,
  );
}
