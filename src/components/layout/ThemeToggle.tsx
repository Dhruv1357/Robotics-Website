"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { resolveTheme, THEME_STORAGE_KEY, type ThemeScheme } from "@/lib/theme";

const OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

function prefersDark() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function readMetaScheme(): ThemeScheme {
  const content = document.querySelector('meta[name="color-scheme"]')?.getAttribute("content");
  return resolveTheme(content, prefersDark());
}

function applyScheme(scheme: ThemeScheme) {
  document.querySelector('meta[name="color-scheme"]')?.setAttribute("content", scheme);
}

export function ThemeToggle() {
  const [scheme, setScheme] = React.useState<ThemeScheme>("dark");
  const [ready, setReady] = React.useState(false);
  const lensRef = React.useRef<HTMLSpanElement>(null);
  const glintRef = React.useRef<HTMLSpanElement>(null);
  const optionRefs = React.useRef<Record<ThemeScheme, HTMLButtonElement | null>>({ light: null, dark: null });

  React.useEffect(() => {
    let initial = readMetaScheme();
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored !== null) initial = resolveTheme(stored, prefersDark());
      if (stored === "light dark") localStorage.setItem(THEME_STORAGE_KEY, initial);
    } catch {
      // Browser storage can be unavailable; the active meta theme still works.
    }
    setScheme(initial);
    applyScheme(initial);
    setReady(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY && event.key !== null) return;
      const next = resolveTheme(event.newValue, prefersDark());
      setScheme(next);
      applyScheme(next);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const chooseTheme = (next: ThemeScheme) => {
    if (next === scheme) return;
    setScheme(next);
    applyScheme(next);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches;
    if (!reducedMotion) {
      const lens = lensRef.current;
      const glint = glintRef.current;
      const icon = optionRefs.current[next]?.querySelector("svg");
      // The carrier moves continuously; the inner material stretches and settles
      // independently. Interruptible animations keep rapid toggles responsive.
      for (const element of [lens, glint, icon]) {
        element?.getAnimations?.().forEach(animation => animation.cancel());
      }
      lens?.animate?.([
        { transform: "scale(1, 1)", offset: 0 },
        { transform: "scale(.94, 1.06)", offset: .13 },
        { transform: "scale(1.21, .87)", offset: .38 },
        { transform: "scale(.96, 1.04)", offset: .72 },
        { transform: "scale(1, 1)", offset: 1 },
      ], { duration: 610, easing: "cubic-bezier(.2,.7,.2,1)" });
      glint?.animate?.([
        { transform: "translateX(-110%) rotate(-23deg)", opacity: 0 },
        { opacity: .75, offset: .36 },
        { transform: "translateX(170%) rotate(-23deg)", opacity: 0 },
      ], { duration: 620, easing: "cubic-bezier(.2,.7,.25,1)" });
      icon?.animate?.([
        { transform: `rotate(${next === "light" ? "-34" : "32"}deg) scale(.82)` },
        { transform: "rotate(5deg) scale(1.19)", offset: .62 },
        { transform: "rotate(0deg) scale(1.08)" },
      ], { duration: 540, easing: "cubic-bezier(.18,.78,.25,1)" });
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // A theme can still be chosen without persistent storage.
    }
  };

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="theme-switch"
      data-theme={scheme}
      data-ready={ready ? "true" : "false"}
    >
      <span className="theme-switch__track" aria-hidden="true" />
      <span className="theme-switch__thumb" aria-hidden="true">
        <span className="theme-switch__lens" ref={lensRef}>
          <span className="theme-switch__glint" ref={glintRef} />
        </span>
      </span>
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          ref={(element) => { optionRefs.current[value] = element; }}
          data-theme-option={value}
          type="button"
          aria-label={`${label} theme`}
          aria-pressed={scheme === value}
          title={`${label} theme`}
          onClick={() => chooseTheme(value)}
          className="theme-switch__option"
        >
          <Icon className="theme-switch__icon" aria-hidden="true" strokeWidth={1.85} />
        </button>
      ))}
    </div>
  );
}
