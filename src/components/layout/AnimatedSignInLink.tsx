"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { canAnimateRoute, navigateWithRouteMotion } from "@/lib/route-motion";

/** A prefetched route and native shared-element morph, without a loading overlay. */
export function AnimatedSignInLink({ children, className }: { children: ReactNode; className?: string }) {
  const router = useRouter();

  return (
    <Link
      href="/login"
      prefetch={true}
      className={className}
      onNavigate={(event) => {
        if (!canAnimateRoute()) return;
        event.preventDefault();
        navigateWithRouteMotion("auth", () => router.push("/login"));
      }}
    >
      {children}
    </Link>
  );
}
