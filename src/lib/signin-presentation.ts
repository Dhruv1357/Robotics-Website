/** Visual-only confirmation after a successful server response. Never used as authentication. */
export const SIGN_IN_PRESENTATION_MS = 1600;
export const VERIFY_PROGRESS_MS = 1150;

export function signInCompletion(elapsedMs: number) {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  return {
    // Match the visual verification fill, which stops short of completion.
    start: elapsed >= VERIFY_PROGRESS_MS ? .8 : .08 + .72 * elapsed / VERIFY_PROGRESS_MS,
    // Even with reduced motion, preserve a readable static progress status.
    duration: Math.max(180, SIGN_IN_PRESENTATION_MS - elapsed),
  };
}

export function waitForSignInPresentation(duration: number, signal: AbortSignal) {
  if (duration <= 0 || signal.aborted) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, duration);
    signal.addEventListener("abort", finish, { once: true });
  });
}
