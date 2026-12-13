"use client";

import { useEffect, useState } from "react";
import type { ReactElement } from "react";

type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "vibi-theme";

function resolveDark(preference: ThemePreference): boolean {
  if (preference === "dark") return true;
  if (preference === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function applyTheme(preference: ThemePreference) {
  const dark = resolveDark(preference);
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", !dark);
  root.style.colorScheme = dark ? "dark" : "light";
}

function readPreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {}
  return "system";
}

function SystemIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <rect stroke="currentColor" strokeWidth="1.8" x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" stroke="currentColor" strokeLinecap="round" strokeWidth="1.8" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="16" viewBox="0 0 24 24" width="16">
      <path
        d="M20 14.3A8.2 8.2 0 1 1 9.7 4a6.5 6.5 0 0 0 10.3 10.3Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

const options: { value: ThemePreference; label: string; title: string; icon: () => ReactElement }[] = [
  { value: "system", label: "Tema del dispositivo", title: "Usar tema del dispositivo", icon: SystemIcon },
  { value: "light", label: "Tema claro", title: "Tema claro", icon: SunIcon },
  { value: "dark", label: "Tema oscuro", title: "Tema oscuro", icon: MoonIcon },
];

export function ThemeToggle() {
  const [preference, setPreference] = useState<ThemePreference>("system");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setPreference(readPreference());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    applyTheme(preference);
    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {}

    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference, mounted]);

  return (
    <div
      aria-label="Tema de color"
      className="inline-flex items-center gap-1 rounded-xl border border-line bg-surface p-1"
      role="group"
    >
      {options.map((option) => {
        const active = (mounted ? preference : "system") === option.value;
        const Icon = option.icon;
        return (
          <button
            aria-label={option.label}
            aria-pressed={active}
            className={`grid h-9 w-9 place-items-center rounded-lg transition ${
              active
                ? "bg-moss text-white shadow-sm dark:text-[#07110b]"
                : "text-muted hover:bg-canvas hover:text-ink"
            }`}
            key={option.value}
            onClick={() => setPreference(option.value)}
            title={option.title}
            type="button"
          >
            <Icon />
          </button>
        );
      })}
    </div>
  );
}
