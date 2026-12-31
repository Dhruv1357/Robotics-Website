"use client";

import { createPortal } from "react-dom";
import type { CSSProperties } from "react";
import { CheckCircle2, Cpu, ShieldCheck } from "lucide-react";

export type SignInProgressState =
  | { stage: "verifying" }
  | { stage: "opening"; start: number; duration: number };

export function SignInProgress({ progress }: { progress: SignInProgressState | null }) {
  if (!progress || typeof document === "undefined") return null;
  const opening = progress.stage === "opening";
  const style = opening
    ? ({ "--sign-in-start": progress.start, "--sign-in-finish-ms": `${progress.duration}ms` } as CSSProperties)
    : undefined;

  // Keep the visual status outside transformed/blurred auth-card ancestors.
  // This is an informational, noninteractive overlay, not a modal or a new access mechanism.
  return createPortal(
    <div className="lab-signin-progress" data-stage={progress.stage} style={style}>
      <div className="lab-signin-progress__card">
        <div className="lab-signin-progress__emblem" aria-hidden="true">
          <span className="lab-signin-progress__orbit" />
          <Cpu className="size-8" strokeWidth={1.7} />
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
        <div
          role="progressbar"
          aria-label="Sign-in progress"
          aria-valuetext={opening ? "Access verified. Opening the workspace." : "Verifying account"}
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
