"use client";

import { useState } from "react";

import { cardClass } from "@/lib/styles";
import type { NewProjectInput, Project } from "@/types/vibi";

import { ProjectDialog } from "./project-dialog";

const statusMeta = {
  completed: {
    label: "Completado",
    dot: "bg-blue-500",
    text: "text-blue-700 dark:text-blue-300",
  },
  partial: {
    label: "Parcial",
    dot: "bg-amber-500",
    text: "text-amber-700 dark:text-amber-300",
  },
  blocked: {
    label: "Bloqueado",
    dot: "bg-red-500",
    text: "text-red-700 dark:text-red-300",
  },
} as const;

export function ProjectsGrid({
  projects,
  selectedProjectId,
  disabled,
  onSelect,
  onResume,
  onUpdate,
  onDelete,
}: {
  projects: Project[];
  selectedProjectId: string;
  disabled: boolean;
  onSelect: (projectId: string) => void;
  onResume: (project: Project) => void;
  onUpdate: (projectId: string, input: NewProjectInput) => Promise<boolean>;
  onDelete: (projectId: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState<Project | null>(null);

  return (
    <section className="mt-9">
      <div className="mb-4 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-soft">Proyectos</p>
          <h2 className="mt-1 text-xl font-semibold">Tu contexto, a mano</h2>
        </div>
        <span className="text-sm text-muted">
          {projects.length} {projects.length === 1 ? "proyecto" : "proyectos"}
        </span>
      </div>

      {projects.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((project) => {
            const isSelected = project.id === selectedProjectId;

            return (
              <article
                className={`${cardClass} overflow-hidden transition hover:-translate-y-0.5 hover:border-moss/40 ${
                  isSelected ? "border-moss/60 ring-1 ring-moss/20" : ""
                }`}
                key={project.id}
              >
                <button
                  aria-pressed={isSelected}
                  className="block w-full p-4 text-left"
                  onClick={() => onSelect(project.id)}
                  type="button"
                >
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/25"
                        style={{ backgroundColor: project.color || "rgb(var(--moss))" }}
                      />
                      <span className="truncate font-semibold">{project.name}</span>
                    </div>
                    {project.last_status && (
                      <span
                        className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${statusMeta[project.last_status].text}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${statusMeta[project.last_status].dot}`} />
                        {statusMeta[project.last_status].label}
                      </span>
                    )}
                  </div>
                  <p className="min-h-10 text-sm leading-5 text-muted">
                    {project.description || "Sin descripción todavía."}
                  </p>
                  {project.last_next_step ? (
                    <div className="mt-4 border-t border-line pt-3">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-moss">Próximo paso</p>
                      <p className="mt-1 line-clamp-2 text-sm font-medium leading-5">
                        {project.last_next_step}
                      </p>
                    </div>
                  ) : (
                    <p className="mt-4 border-t border-line pt-3 text-xs text-muted-soft">
                      Aún no hay checkpoint
                    </p>
                  )}
                </button>

                <div className="flex items-center justify-between gap-3 border-t border-line bg-canvas/60 px-4 py-2.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-soft">
                      {isSelected ? "Proyecto activo" : "Clic para seleccionar"}
                    </span>
                    <button
                      className="rounded-md px-2 py-1 text-xs font-semibold text-muted transition hover:bg-surface hover:text-ink"
                      onClick={() => setEditing(project)}
                      type="button"
                    >
                      Editar
                    </button>
                  </div>
                  <button
                    className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-moss transition hover:bg-moss-soft disabled:opacity-50"
                    disabled={disabled}
                    onClick={() => onResume(project)}
                    type="button"
                  >
                    Retomar
                    <svg aria-hidden="true" fill="none" height="13" viewBox="0 0 24 24" width="13">
                      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                    </svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ProjectDialog
        disabled={disabled}
        onClose={() => setEditing(null)}
        onDelete={editing ? () => onDelete(editing.id) : undefined}
        onSave={(input) => (editing ? onUpdate(editing.id, input) : Promise.resolve(false))}
        open={Boolean(editing)}
        project={editing}
      />
    </section>
  );
}
