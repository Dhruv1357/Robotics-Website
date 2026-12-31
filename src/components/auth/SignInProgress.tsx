"use client";

import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import { CheckCircle2, Cpu, ShieldCheck } from "lucide-react";

export type SignInDestination = "login" | "local" | "college";

export type SignInProgressState =
  | { stage: "navigation"; destination: SignInDestination; duration: number }
  | { stage: "verifying" }
  | { stage: "opening"; start: number; duration: number };

export function SignInProgress({ progress }: { progress: SignInProgressState | null }) {
  if (!progress || typeof document === "undefined") return null;
  const opening = progress.stage === "opening";
  const navigation = progress.stage === "navigation";
  const style = progress.stage === "opening"
    ? ({ "--sign-in-start": progress.start, "--sign-in-finish-ms": `${progress.duration}ms` } as CSSProperties)
    : navigation ? ({ "--sign-in-navigation-ms": `${progress.duration}ms` } as CSSProperties) : undefined;
  const heading = navigation ? "Preparing sign-in" : opening ? "Access verified" : "Signing you in";
  const description = navigation
    ? (progress.destination === "local" ? "Opening the local robotics test workspace…" : progress.destination === "college" ? "Connecting to college sign-in…" : "Opening the secure lab sign-in page…")
    : opening ? "Opening your workspace…" : "Verifying your account…";
  const progressText = navigation ? description : opening ? "Access verified. Opening the workspace." : "Verifying account";

  // Keep the visual status outside transformed/blurred auth-card ancestors.
  // This is an informational, noninteractive overlay, not a modal or a new access mechanism.
  return createPortal(
    <div className="lab-signin-progress" data-stage={progress.stage} style={style}>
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
            {heading}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {description}
          </p>
        </div>
        <div
          role="progressbar"
          aria-label="Sign-in progress"
          aria-valuetext={progressText}
          className="lab-signin-progress__track"
        >
          <span className="lab-signin-progress__fill" aria-hidden="true" />
        </div>
        <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted">
          <ShieldCheck className="size-4 text-accent" aria-hidden="true" /> Secure workspace
        </div>
      </div>
    </div>,
    document.body,
  );
}
