"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { SignInProgressState, SignInDestination } from "@/components/auth/SignInProgress";
import { SIGN_IN_PRESENTATION_MS, waitForSignInPresentation } from "@/lib/signin-presentation";

export function useSignInNavigation() {
  const [progress, setProgress] = useState<SignInProgressState | null>(null);
  const active = useRef<AbortController | null>(null);

  useEffect(() => () => {
    if (active.current) {
      active.current.abort();
      document.documentElement.removeAttribute("data-lab-signin-entry");
    }
  }, []);

  const begin = async (destination: SignInDestination, navigate: () => void) => {
    const root = document.documentElement;
    // The public header and primary CTA may both be present. Only one navigation
    // may start at a time; browser modifiers/new-tab behavior are not intercepted.
    if (root.hasAttribute("data-lab-signin-entry") || root.hasAttribute("data-lab-auth-transition")) return;
    const controller = new AbortController();
    active.current = controller;
    root.setAttribute("data-lab-signin-entry", "true");
    setProgress({ stage: "navigation", destination, duration: SIGN_IN_PRESENTATION_MS });
    await waitForSignInPresentation(SIGN_IN_PRESENTATION_MS, controller.signal);
    if (controller.signal.aborted) return;
    // Remove the portal before capturing the shared-element transition.
    flushSync(() => setProgress(null));
    root.removeAttribute("data-lab-signin-entry");
    active.current = null;
    navigate();
  };

  return { progress, begin };
}
