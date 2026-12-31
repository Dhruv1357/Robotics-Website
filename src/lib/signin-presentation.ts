/** Visual-only progress. Never used as authentication or as a server-work estimate. */
export const SIGN_IN_PRESENTATION_MS = 2000;
export const SIGN_IN_FINISH_HOLD_MS = 120;
export const VERIFY_PROGRESS_MS = 1600;

export function verificationProgress(elapsedMs: number) {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  return Math.min(.8, .8 * elapsed / VERIFY_PROGRESS_MS);
}

export function signInCompletion(elapsedMs: number) {
  const elapsed = Number.isFinite(elapsedMs) ? Math.max(0, elapsedMs) : 0;
  return {
    start: verificationProgress(elapsed),
    // Slow verification cannot finish until the actual authentication response.
    duration: Math.max(200, SIGN_IN_PRESENTATION_MS - elapsed),
  };
}

export function completedSignInProgress(start: number, duration: number, elapsedMs: number) {
  const fraction = Math.min(1, Math.max(0, elapsedMs / duration));
  return start + (1 - start) * fraction;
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
