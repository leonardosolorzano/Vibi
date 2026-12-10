"use client";

import { useEffect, useState } from "react";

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

const options: { value: ThemePreference; label: string; title: string }[] = [
  { value: "system", label: "Auto", title: "Usar tema del dispositivo" },
  { value: "light", label: "Claro", title: "Tema claro" },
  { value: "dark", label: "Oscuro", title: "Tema oscuro" },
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
      className="inline-flex items-center rounded-lg border border-line bg-surface p-0.5 text-xs"
      role="group"
    >
      {options.map((option) => {
        const active = (mounted ? preference : "system") === option.value;
        return (
          <button
            aria-pressed={active}
            className={`rounded-md px-2.5 py-1.5 font-semibold transition ${
              active
                ? "bg-moss-soft text-moss"
                : "text-muted hover:text-ink"
            }`}
            key={option.value}
            onClick={() => setPreference(option.value)}
            title={option.title}
            type="button"
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
