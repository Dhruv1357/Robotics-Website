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
      <span className="theme-switch__thumb" aria-hidden="true" />
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          data-theme-option={value}
          type="button"
          aria-label={`${label} theme`}
          aria-pressed={scheme === value}
          title={`${label} theme`}
          onClick={() => chooseTheme(value)}
          className="theme-switch__option"
        >
          <Icon className="theme-switch__icon" aria-hidden="true" strokeWidth={1.8} />
        </button>
      ))}
    </div>
  );
}
