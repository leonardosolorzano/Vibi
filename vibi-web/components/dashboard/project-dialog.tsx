"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  DEFAULT_PROJECT_COLOR,
  normalizeHex,
  projectColorPresets,
  readableOn,
} from "@/lib/colors";
import { fieldClass, primaryButtonClass, secondaryButtonClass, textareaClass } from "@/lib/styles";
import { VibiMark } from "@/components/ui/vibi-logo";
import type { NewProjectInput, Project } from "@/types/vibi";

export function ProjectDialog({
  open,
  disabled,
  project,
  onSave,
  onDelete,
  onClose,
}: {
  open: boolean;
  disabled: boolean;
  project?: Project | null;
  onSave: (input: NewProjectInput) => Promise<boolean>;
  onDelete?: () => Promise<boolean>;
  onClose: () => void;
}) {
  const isEdit = Boolean(project);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [color, setColor] = useState(project?.color ?? DEFAULT_PROJECT_COLOR);

  useEffect(() => {
    if (open) {
      setColor(project?.color ?? DEFAULT_PROJECT_COLOR);
      setConfirmDelete(false);
    }
  }, [open, project]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting && !deleting) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, submitting, deleting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    setSubmitting(true);
    try {
      const ok = await onSave({
        name: String(formData.get("name") ?? "").trim(),
        description: String(formData.get("description") ?? "").trim(),
        color: normalizeHex(color),
      });
      if (ok) onClose();
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!onDelete) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setDeleting(true);
    try {
      const ok = await onDelete();
      if (ok) onClose();
    } finally {
      setDeleting(false);
    }
  }

  if (!open) return null;

  const busy = disabled || submitting || deleting;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="project-dialog-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl sm:p-7"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <VibiMark className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">
                {isEdit ? "Editar proyecto" : "Nuevo proyecto"}
              </p>
              <h2 className="mt-2 text-2xl font-semibold" id="project-dialog-title">
                {isEdit ? "Ajusta tu proyecto" : "Dale un lugar a tu trabajo"}
              </h2>
            </div>
          </div>
          <button
            aria-label="Cerrar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xl text-muted transition hover:bg-canvas hover:text-ink"
            disabled={busy}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium">
            Nombre del proyecto
            <input
              autoFocus
              className={fieldClass}
              defaultValue={project?.name ?? ""}
              disabled={busy}
              maxLength={120}
              name="name"
              placeholder="Ej. infotech-db"
              required
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Descripción <span className="font-normal text-muted-soft">(opcional)</span>
            <textarea
              className={textareaClass}
              defaultValue={project?.description ?? ""}
              disabled={busy}
              maxLength={500}
              name="description"
              placeholder="De qué se trata este proyecto"
            />
          </label>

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
                    disabled={busy}
                    key={preset.value}
                    onClick={() => setColor(preset.value)}
                    style={{ backgroundColor: preset.value, color: readableOn(preset.value) }}
                    title={preset.name}
                    type="button"
                  >
                    {active && (
                      <svg aria-hidden="true" fill="none" height="14" viewBox="0 0 24 24" width="14">
                        <path d="m5 12 5 5L20 7" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" />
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
                  <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
                </svg>
                <input
                  aria-label="Elegir color personalizado"
                  className="sr-only"
                  disabled={busy}
                  name="color"
                  onChange={(event) => setColor(normalizeHex(event.target.value))}
                  type="color"
                  value={color}
                />
              </label>
            </div>
          </fieldset>

          {isEdit && onDelete && (
            <div className="rounded-xl border border-red-200 bg-red-50/60 px-3 py-3 dark:border-red-900/50 dark:bg-red-950/20">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">Zona de peligro</p>
              <p className="mt-1 text-xs leading-5 text-red-700/80 dark:text-red-300/80">
                Eliminar el proyecto borra también sus bloques y checkpoints.
              </p>
              <button
                className="mt-2 text-sm font-semibold text-red-700 underline underline-offset-2 transition hover:text-red-800 disabled:opacity-60 dark:text-red-300"
                disabled={busy}
                onClick={() => void handleDelete()}
                type="button"
              >
                {deleting ? "Eliminando..." : confirmDelete ? "Confirmar eliminación" : "Eliminar proyecto"}
              </button>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button className={`${secondaryButtonClass} sm:w-auto`} disabled={busy} onClick={onClose} type="button">
              Cancelar
            </button>
            <button className={`${primaryButtonClass} sm:w-auto`} disabled={busy}>
              {submitting ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear proyecto"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
