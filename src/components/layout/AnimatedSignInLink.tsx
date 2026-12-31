"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { SignInProgress } from "@/components/auth/SignInProgress";
import { useSignInNavigation } from "@/components/layout/useSignInNavigation";

/** Keep links, keyboard/modifier navigation and authentication behavior intact.
 * A native shared-element transition is an enhancement; CSS handles other browsers.
 */
export function AnimatedSignInLink({ children, className }: { children: ReactNode; className?: string }) {
  const router = useRouter();
  const { progress, begin } = useSignInNavigation();

  const navigateWithAnimation = () => {
    if (typeof document.startViewTransition !== "function" || document.visibilityState !== "visible" ||
      window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches) {
      router.push("/login");
      return;
    }
    const root = document.documentElement;
    if (root.hasAttribute("data-lab-auth-transition")) return;
    root.setAttribute("data-lab-auth-transition", "true");

    const cleanup = () => root.removeAttribute("data-lab-auth-transition");
    let transition: ViewTransition | undefined;
    let nativeUsable = true;
    try {
      transition = document.startViewTransition(() => new Promise<void>((resolve) => {
        let complete = false;
        let timer = 0;
        const observer = new MutationObserver(check);
        function finish() {
          if (complete) return;
          complete = true;
          observer.disconnect();
          window.clearTimeout(timer);
          resolve();
        }
        function check() {
          const scene = document.querySelector("[data-auth-scene]");
          if (scene?.querySelector("[data-auth-page-ready]")) {
            // Retain this marker on the route instance so removing the transient
            // root attribute does not replay the fallback entrance after the morph.
            if (nativeUsable) scene.setAttribute("data-lab-native-arrival", "true");
            finish();
          }
        }

        observer.observe(document.body, { childList: true, subtree: true });
        // Do not freeze the old page on slow requests. The normal entry animation
        // will still play when the login scene arrives after this deadline.
        timer = window.setTimeout(() => {
          cleanup();
          transition?.skipTransition();
          finish();
        }, 850);
        try {
          router.push("/login");
          check();
        } catch {
          finish();
          cleanup();
          window.location.assign("/login");
        }
      }));
      void transition.ready.catch(() => {
        nativeUsable = false;
        document.querySelector("[data-auth-scene]")?.removeAttribute("data-lab-native-arrival");
        cleanup();
      });
      void transition.finished.then(cleanup, cleanup);
    } catch {
      cleanup();
      router.push("/login");
    }
  };

  return (
    <>
      <Link href="/login" className={className} aria-busy={progress !== null}
        onNavigate={(event) => {
          event.preventDefault();
          void begin("login", navigateWithAnimation);
        }}>
        {children}
      </Link>
      <SignInProgress progress={progress} />
    </>
  );
}
