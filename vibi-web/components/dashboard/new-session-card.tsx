"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { cardClass, fieldClass, primaryButtonClass, selectClass, textareaClass } from "@/lib/styles";
import type { Project, StartSessionInput } from "@/types/vibi";

export function NewSessionCard({
  projects,
  selectedProject,
  disabled,
  onSelectProject,
  onStart,
}: {
  projects: Project[];
  selectedProject: Project | null;
  disabled: boolean;
  onSelectProject: (projectId: string) => void;
  onStart: (input: StartSessionInput) => Promise<boolean>;
}) {
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const plannedMinutes = String(formData.get("planned_minutes") ?? "").trim();

    setSubmitting(true);
    try {
      const started = await onStart({
        project_id: selectedProject?.id ?? "",
        intention: String(formData.get("intention") ?? "").trim(),
        planned_minutes: plannedMinutes ? Number(plannedMinutes) : null,
      });

      if (started) form.reset();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`${cardClass} p-5 sm:p-7`}>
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
              maxLength={500}
              name="intention"
              placeholder="Una sola cosa concreta que quieres dejar terminada..."
              required
            />
          </label>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="block flex-1 space-y-2 text-sm font-medium">
              Duración planeada <span className="font-normal text-muted-soft">(opcional)</span>
              <div className="relative">
                <input
                  className={`${fieldClass} appearance-none pr-14`}
                  disabled={disabled || submitting}
                  max="1440"
                  min="1"
                  name="planned_minutes"
                  placeholder="45"
                  type="number"
                />
                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-soft">
                  min
                </span>
              </div>
            </label>
            <button
              className={`${primaryButtonClass} sm:min-w-44`}
              disabled={disabled || submitting || !selectedProject}
            >
              {submitting ? "Iniciando..." : "Empezar a enfocarme"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
