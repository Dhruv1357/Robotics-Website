import { describe, expect, it, vi } from "vitest";
import { signInCompletion, waitForSignInPresentation } from "@/lib/signin-presentation";

describe("visual sign-in completion", () => {
  it("gives fast successful requests about 1.6 seconds of presentation", () => {
    expect(signInCompletion(0, false)).toEqual({ start: .08, duration: 1600 });
    expect(signInCompletion(500, false).duration).toBe(1100);
    expect(signInCompletion(1150, false)).toEqual({ start: .8, duration: 450 });
  });
  it("does not pretend a slow verification is complete and settles briefly when confirmed", () => {
    expect(signInCompletion(5000, false)).toEqual({ start: .8, duration: 180 });
  });
  it("removes the deliberate presentation delay for reduced motion", () => {
    expect(signInCompletion(0, true).duration).toBe(0);
  });
  it("allows navigating away to cancel the presentation delay", async () => {
    vi.useFakeTimers();
    try {
      const controller = new AbortController();
      const wait = waitForSignInPresentation(1600, controller.signal);
      controller.abort();
      await wait;
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
