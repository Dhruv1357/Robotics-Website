"use client";

import * as React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

type ThemeScheme = "dark" | "light" | "light dark";

const STORAGE_KEY = "color-scheme";

function readMetaScheme(): ThemeScheme {
  if (typeof document === "undefined") return "dark";
  const content = document
    .querySelector('meta[name="color-scheme"]')
    ?.getAttribute("content");
  if (content === "light" || content === "dark" || content === "light dark") {
    return content;
  }
  return "dark";
}

function applyScheme(scheme: ThemeScheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute("content", scheme);
  }
}

export function ThemeToggle() {
  const [scheme, setScheme] = React.useState<ThemeScheme>("dark");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored === "light" || stored === "dark" || stored === "light dark") {
        setScheme(stored);
        applyScheme(stored);
      } else {
        setScheme(readMetaScheme());
      }
    } catch {
      setScheme(readMetaScheme());
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = event.newValue;
      const resolved: ThemeScheme =
        next === "light" || next === "dark" || next === "light dark"
          ? next
          : "dark";
      setScheme(resolved);
      applyScheme(resolved);
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const cycleTheme = () => {
    const order: ThemeScheme[] = ["dark", "light", "light dark"];
    const next = order[(order.indexOf(scheme) + 1) % order.length] ?? "dark";
    setScheme(next);
    applyScheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors when site data is blocked
    }
  };

  const label = !mounted
    ? "Theme: Dark"
    : scheme === "dark"
      ? "Dark"
      : scheme === "light"
        ? "Light"
        : "System";

  const Icon = !mounted
    ? Moon
    : scheme === "dark"
      ? Moon
      : scheme === "light"
        ? Sun
        : Monitor;

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={cycleTheme}
      aria-label={`Color theme: ${label}. Activate to switch theme.`}
      className="min-h-10 gap-2 px-3 text-xs"
    >
      <Icon className="h-4 w-4 text-accent" aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}
