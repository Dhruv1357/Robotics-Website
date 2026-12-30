"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeScheme = "dark" | "light" | "light dark";
const STORAGE_KEY = "color-scheme";
const OPTIONS = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "light dark", label: "System", Icon: Monitor },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

function isThemeScheme(value: unknown): value is ThemeScheme {
  return value === "light" || value === "dark" || value === "light dark";
}

function readMetaScheme(): ThemeScheme {
  if (typeof document === "undefined") return "dark";
  const content = document.querySelector('meta[name="color-scheme"]')?.getAttribute("content");
  return isThemeScheme(content) ? content : "dark";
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
      const stored = localStorage.getItem(STORAGE_KEY);
      if (isThemeScheme(stored)) initial = stored;
    } catch {
      // Browser storage can be unavailable; the active meta theme still works.
    }
    setScheme(initial);
    applyScheme(initial);
    setReady(true);

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = isThemeScheme(event.newValue) ? event.newValue : "dark";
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
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // A theme can still be chosen without persistent storage.
    }
  };

  return (
    <div
      role="group"
      aria-label="Color theme"
      className="theme-switch"
      data-position={OPTIONS.findIndex((option) => option.value === scheme)}
      data-ready={ready ? "true" : "false"}
    >
      <span className="theme-switch__thumb" aria-hidden="true" />
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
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
