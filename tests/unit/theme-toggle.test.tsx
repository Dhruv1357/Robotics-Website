import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

describe("liquid-glass theme control", () => {
  it("preserves exactly two accessible theme controls and a decorative lens", () => {
    const html = renderToStaticMarkup(<ThemeToggle />);
    expect(html.match(/<button\b/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Light theme"');
    expect(html).toContain('aria-label="Dark theme"');
    expect(html).not.toContain('aria-label="System theme"');
    expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(html).toContain('class="theme-switch__thumb" aria-hidden="true"');
    expect(html).toContain('class="theme-switch__lens"');
    expect(html).toContain('class="theme-switch__glint"');
  });
});
