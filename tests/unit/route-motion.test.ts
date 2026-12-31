import { afterEach, describe, expect, it, vi } from "vitest";
import { navigateWithRouteMotion } from "@/lib/route-motion";

function mockPage({ reduced = false, ready = false } = {}) {
  const attributes = new Map<string, string>();
  const mark = vi.fn();
  const root = {
    setAttribute: (key: string, value: string) => attributes.set(key, value),
    getAttribute: (key: string) => attributes.get(key),
    hasAttribute: (key: string) => attributes.has(key),
    removeAttribute: (key: string) => attributes.delete(key),
  };
  const skipTransition = vi.fn();
  let finished: Promise<void> | undefined;
  const start = vi.fn((update: () => Promise<void>) => {
    finished = Promise.resolve().then(update);
    return { ready: finished, finished, skipTransition };
  });
  class Observer {
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal("document", {
    documentElement: root,
    visibilityState: "visible",
    body: {},
    querySelector: () => ready ? { querySelector: () => ({}), setAttribute: mark, removeAttribute: vi.fn() } : null,
    startViewTransition: start,
  });
  vi.stubGlobal("window", { matchMedia: () => ({ matches: reduced }), setTimeout, clearTimeout });
  vi.stubGlobal("MutationObserver", Observer);
  return { root, start, mark, skipTransition, finished: () => finished };
}

afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("route motion progressively enhances navigation", () => {
  it("uses normal navigation with reduced motion", () => {
    const page = mockPage({ reduced: true });
    const navigate = vi.fn();
    navigateWithRouteMotion("auth", navigate);
    expect(navigate).toHaveBeenCalledOnce();
    expect(page.start).not.toHaveBeenCalled();
  });
  it("marks a real destination and cleans up after the transition", async () => {
    const page = mockPage({ ready: true });
    const navigate = vi.fn();
    navigateWithRouteMotion("workspace", navigate);
    expect(page.root.getAttribute("data-lab-route-transition")).toBe("workspace");
    await page.finished();
    expect(navigate).toHaveBeenCalledOnce();
    expect(page.mark).toHaveBeenCalledWith("data-lab-native-arrival", "true");
    expect(page.root.hasAttribute("data-lab-route-transition")).toBe(false);
  });
  it("never freezes a slow route indefinitely", async () => {
    vi.useFakeTimers();
    const page = mockPage();
    const navigate = vi.fn();
    navigateWithRouteMotion("auth", navigate);
    await vi.advanceTimersByTimeAsync(850);
    await page.finished();
    expect(navigate).toHaveBeenCalledOnce();
    expect(page.skipTransition).toHaveBeenCalledOnce();
    expect(page.mark).not.toHaveBeenCalled();
    expect(page.root.hasAttribute("data-lab-route-transition")).toBe(false);
  });
});
