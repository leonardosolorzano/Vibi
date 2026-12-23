"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { cardClass, fieldClass, primaryButtonClass, selectClass, textareaClass } from "@/lib/styles";
import type { Project, StartSessionInput } from "@/types/vibi";

const durationPresets = [
  { label: "25m", minutes: "25" },
  { label: "45m", minutes: "45" },
  { label: "60m", minutes: "60" },
  { label: "Libre", minutes: "" },
] as const;

export function NewSessionCard({
  projects,
  selectedProject,
  intention,
  disabled,
  onSelectProject,
  onIntentionChange,
  onStart,
}: {
  projects: Project[];
  selectedProject: Project | null;
  intention: string;
  disabled: boolean;
  onSelectProject: (projectId: string) => void;
  onIntentionChange: (value: string) => void;
  onStart: (input: StartSessionInput) => Promise<boolean>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [plannedMinutes, setPlannedMinutes] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const parsed = Number(plannedMinutes);
    const minutes = plannedMinutes.trim() && Number.isFinite(parsed)
      ? Math.min(1440, Math.max(1, Math.round(parsed)))
      : null;

    setSubmitting(true);
    try {
      const started = await onStart({
        project_id: selectedProject?.id ?? "",
        intention: intention.trim(),
        planned_minutes: minutes,
      });

      if (started) {
        form.reset();
        setPlannedMinutes("");
        onIntentionChange("");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`${cardClass} p-5 sm:p-7`} id="nuevo-bloque">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-soft">Nuevo bloque</p>
          <h2 className="mt-2 text-xl font-semibold">¿En qué vas a avanzar?</h2>
        </div>
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-moss-soft text-lg text-moss">
          ↗
        </span>
      </div>

      {projects.length === 0 ? (
        <p className="rounded-xl bg-canvas p-4 text-sm leading-6 text-muted">
          Crea tu primer proyecto para iniciar una sesión de Deep Work y guardar el contexto al
          terminar.
        </p>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium">
            Proyecto
            <div className="relative">
              <select
                className={selectClass}
                disabled={disabled || submitting}
                value={selectedProject?.id ?? ""}
                onChange={(event) => onSelectProject(event.target.value)}
              >
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-soft"
                fill="none"
                height="16"
                viewBox="0 0 24 24"
                width="16"
              >
                <path d="m6 9 6 6 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </div>
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Intención de este bloque
            <textarea
              className={textareaClass}
              disabled={disabled || submitting}
              id="intention"
              maxLength={500}
              name="intention"
              onChange={(event) => onIntentionChange(event.target.value)}
              placeholder="Una sola cosa concreta que quieres dejar terminada..."
              required
              value={intention}
            />
          </label>

          <div className="space-y-2">
            <p className="text-sm font-medium">
              Duración planeada <span className="font-normal text-muted-soft">(opcional)</span>
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Duraciones rápidas">
              {durationPresets.map((preset) => {
                const active = plannedMinutes === preset.minutes;
                return (
                  <button
                    aria-pressed={active}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-semibold transition ${
                      active
                        ? "border-moss bg-moss-soft text-moss"
                        : "border-line-strong bg-surface text-muted hover:border-moss/40 hover:text-ink"
                    }`}
                    disabled={disabled || submitting}
                    key={preset.label}
                    onClick={() => setPlannedMinutes(preset.minutes)}
                    type="button"
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className={`${fieldClass} flex items-center gap-3`}>
              <input
                aria-label="Duración planeada en minutos"
                className="min-w-0 flex-1 bg-transparent text-sm leading-6 text-ink outline-none placeholder:text-muted-soft [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                disabled={disabled || submitting}
                max="1440"
                min="1"
                name="planned_minutes"
                onChange={(event) => setPlannedMinutes(event.target.value)}
                placeholder="O escribe tus minutos"
                type="number"
                value={plannedMinutes}
              />
              <span className="shrink-0 text-sm leading-6 text-muted-soft">min</span>
            </div>
          </div>

          <button
            className={`${primaryButtonClass} w-full sm:w-auto sm:min-w-48`}
            disabled={disabled || submitting || !selectedProject}
          >
            {submitting ? "Iniciando..." : "Empezar a enfocarme"}
          </button>
        </form>
      )}
    </section>
  );
}
