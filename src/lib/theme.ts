/** The only selectable themes. Resolve the retired System setting once. */
export type ThemeScheme = "light" | "dark";

export const THEME_STORAGE_KEY = "color-scheme";

export function resolveTheme(value: unknown, prefersDark: boolean): ThemeScheme {
  if (value === "light" || value === "dark") return value;
  if (value === "light dark") return prefersDark ? "dark" : "light";
  return "dark";
}

/** Runs before first paint and before client hydration. Keep in sync with resolveTheme. */
export const COLOR_SCHEME_INIT_SCRIPT = `(function(){try{
  var v=localStorage.getItem("color-scheme");
  var m=document.querySelector('meta[name="color-scheme"]');
  var theme=v==="light"||v==="dark"?v:v==="light dark"?(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):"dark";
  if(m)m.content=theme;
  if(v==="light dark")localStorage.setItem("color-scheme",theme);
}catch(e){}})();`;
