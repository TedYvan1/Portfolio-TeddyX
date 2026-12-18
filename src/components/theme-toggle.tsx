"use client";

import { useEffect, useSyncExternalStore } from "react";

type Theme = "light" | "dark";

function current(): Theme {
  const forced = document.documentElement.dataset.theme;
  if (forced === "light" || forced === "dark") return forced;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  media.addEventListener("change", callback);
  return () => { observer.disconnect(); media.removeEventListener("change", callback); };
}

/** Bascule entre le thème clair et le thème sombre. */
export function ThemeToggle({ t }: { t: { label: string; toLight: string; toDark: string } }) {
  const theme = useSyncExternalStore(subscribe, current, () => null);
  const next: Theme = theme === "dark" ? "light" : "dark";

  // Filet de sécurité : si React a réécrit <html> (page d'erreur rendue côté client), on réapplique le choix.
  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme");
      if ((saved === "light" || saved === "dark") && document.documentElement.dataset.theme !== saved) document.documentElement.dataset.theme = saved;
    } catch {}
  }, []);

  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch {}
  };

  return (
    <button type="button" onClick={toggle} className="grid h-11 w-11 place-items-center rounded-(--radius) text-muted transition-colors hover:text-foreground" aria-label={theme ? (next === "dark" ? t.toDark : t.toLight) : t.label} title={t.label}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {theme === "dark" ? (
          <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />
        ) : (
          <g><circle cx="12" cy="12" r="4.5" /><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" /></g>
        )}
      </svg>
    </button>
  );
}
