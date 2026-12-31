"use client";

import type { MouseEvent, ReactNode } from "react";
import { SignInProgress, type SignInDestination } from "@/components/auth/SignInProgress";
import { useSignInNavigation } from "@/components/layout/useSignInNavigation";

/** Native link fallback works without client JS, including college provider redirects. */
export function SignInEntryLink({ href, destination, children, className }: {
  href: string;
  destination: SignInDestination;
  children: ReactNode;
  className?: string;
}) {
  const { progress, begin } = useSignInNavigation();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void begin(destination, () => window.location.assign(href));
  };

  return (
    <>
      <a href={href} className={className} onClick={handleClick} aria-busy={progress !== null}>{children}</a>
      <SignInProgress progress={progress} />
    </>
  );
}
