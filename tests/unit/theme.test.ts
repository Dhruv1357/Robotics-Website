import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { COLOR_SCHEME_INIT_SCRIPT, resolveTheme } from "@/lib/theme";

describe("two-position color theme", () => {
  it.each([
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["light dark", true, "dark"],
    ["light dark", false, "light"],
    [null, false, "dark"],
    ["invalid", true, "dark"],
  ] as const)("resolves %s with dark preference %s to %s", (stored, prefersDark, expected) => {
    expect(resolveTheme(stored, prefersDark)).toBe(expected);
    const meta = { content: "dark" };
    let persisted = stored as string | null;
    runInNewContext(COLOR_SCHEME_INIT_SCRIPT, {
      localStorage: {
        getItem: () => persisted,
        setItem: (_key: string, value: string) => { persisted = value; },
      },
      window: { matchMedia: () => ({ matches: prefersDark }) },
      document: { querySelector: () => meta },
    });
    expect(meta.content).toBe(expected);
    expect(persisted).toBe(stored === "light dark" ? expected : stored);
  });

  it("preserves the safe dark default when browser storage is blocked", () => {
    const meta = { content: "dark" };
    expect(() => runInNewContext(COLOR_SCHEME_INIT_SCRIPT, {
      document: { querySelector: () => meta },
      localStorage: { getItem: () => { throw new Error("Storage blocked"); } },
    })).not.toThrow();
    expect(meta.content).toBe("dark");
  });
});
