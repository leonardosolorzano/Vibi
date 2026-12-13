"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import {
  DEFAULT_PROJECT_COLOR,
  normalizeHex,
  projectColorPresets,
  readableOn,
} from "@/lib/colors";
import { cardClass, fieldClass, secondaryButtonClass, textareaClass } from "@/lib/styles";
import type { NewProjectInput } from "@/types/vibi";

export function NewProjectCard({
  disabled,
  onCreate,
}: {
  disabled: boolean;
  onCreate: (input: NewProjectInput) => Promise<boolean>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [color, setColor] = useState(DEFAULT_PROJECT_COLOR);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setSubmitting(true);
    try {
      const created = await onCreate({
        name: String(formData.get("name") ?? "").trim(),
        description: String(formData.get("description") ?? "").trim(),
        color: normalizeHex(String(formData.get("color") ?? "")),
      });

      if (created) {
        form.reset();
        setColor(DEFAULT_PROJECT_COLOR);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`${cardClass} p-5`}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-soft">Nuevo proyecto</p>
      <h2 className="mb-4 mt-1 text-lg font-semibold">Dale un lugar a tu trabajo</h2>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <input
          className={fieldClass}
          disabled={disabled || submitting}
          maxLength={120}
          name="name"
          placeholder="Nombre del proyecto"
          required
        />
        <textarea
          className={textareaClass}
          disabled={disabled || submitting}
          maxLength={500}
          name="description"
          placeholder="Descripción breve (opcional)"
        />

        <fieldset className="space-y-2">
          <legend className="mb-2 text-sm font-medium text-muted">Color</legend>
          <div className="flex flex-wrap items-center gap-2">
            {projectColorPresets.map((preset) => {
              const active = color.toLowerCase() === preset.value.toLowerCase();
              return (
                <button
                  aria-label={preset.name}
                  aria-pressed={active}
                  className={`grid h-8 w-8 place-items-center rounded-full ring-2 ring-offset-2 ring-offset-surface transition hover:scale-105 focus-visible:outline-none focus-visible:ring-ink disabled:opacity-50 ${
                    active ? "ring-ink" : "ring-transparent"
                  }`}
                  disabled={disabled || submitting}
                  key={preset.value}
                  onClick={() => setColor(preset.value)}
                  style={{ backgroundColor: preset.value, color: readableOn(preset.value) }}
                  title={preset.name}
                  type="button"
                >
                  {active && (
                    <svg aria-hidden="true" fill="none" height="14" viewBox="0 0 24 24" width="14">
                      <path
                        d="m5 12 5 5L20 7"
                        stroke="currentColor"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                      />
                    </svg>
                  )}
                </button>
              );
            })}

            <label
              className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-full border border-line-strong bg-surface text-muted ring-2 ring-transparent transition hover:scale-105 hover:text-ink focus-within:ring-ink"
              title="Color personalizado"
            >
              <svg aria-hidden="true" fill="none" height="15" viewBox="0 0 24 24" width="15">
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2"
                />
              </svg>
              <input
                aria-label="Elegir color personalizado"
                className="sr-only"
                disabled={disabled || submitting}
                name="color"
                onChange={(event) => setColor(normalizeHex(event.target.value))}
                type="color"
                value={color}
              />
            </label>
          </div>
          <p className="text-xs text-muted-soft">Elige un color rápido o define el tuyo.</p>
        </fieldset>

        <button className={`${secondaryButtonClass} w-full`} disabled={disabled || submitting}>
          {submitting ? "Creando..." : "Crear proyecto"}
        </button>
      </form>
    </section>
  );
}
