import { describe, expect, it, vi } from "vitest";
import { completedSignInProgress, signInCompletion, verificationProgress, waitForSignInPresentation } from "@/lib/signin-presentation";

describe("visual sign-in completion", () => {
  it("gives fast successful requests two seconds of presentation", () => {
    expect(signInCompletion(0)).toEqual({ start: 0, duration: 2000 });
    expect(signInCompletion(500).duration).toBe(1500);
    expect(signInCompletion(1600)).toEqual({ start: .8, duration: 400 });
  });
  it("cannot reach 100% before verification succeeds", () => {
    expect(verificationProgress(0)).toBe(0);
    expect(verificationProgress(800)).toBeCloseTo(.4);
    expect(verificationProgress(5000)).toBe(.8);
    expect(signInCompletion(5000)).toEqual({ start: .8, duration: 200 });
  });
  it("keeps the rover and fill continuous across the real success response", () => {
    const completion = signInCompletion(625);
    expect(completedSignInProgress(completion.start, completion.duration, 0)).toBe(verificationProgress(625));
    expect(completedSignInProgress(completion.start, completion.duration, completion.duration / 2)).toBeGreaterThan(completion.start);
    expect(completedSignInProgress(completion.start, completion.duration, completion.duration)).toBe(1);
    expect(completedSignInProgress(completion.start, completion.duration, 10000)).toBe(1);
  });
  it("keeps a readable presentation even when CSS reduces motion", () => {
    expect(signInCompletion(0).duration).toBe(2000);
  });
  it("allows navigating away to cancel the presentation delay", async () => {
    vi.useFakeTimers();
    try {
      const controller = new AbortController();
      const wait = waitForSignInPresentation(2000, controller.signal);
      controller.abort();
      await wait;
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });
});
