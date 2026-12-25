"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { VibiMark } from "@/components/ui/vibi-logo";
import { fieldClass, primaryButtonClass, secondaryButtonClass, textareaClass } from "@/lib/styles";
import type { CheckpointUpdateInput, Project } from "@/types/vibi";

export function CheckpointDialog({
  open,
  project,
  disabled,
  onSave,
  onClose,
}: {
  open: boolean;
  project: Project;
  disabled: boolean;
  onSave: (sessionId: string, input: CheckpointUpdateInput) => Promise<boolean>;
  onClose: () => void;
}) {
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, submitting]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!project.last_session_id) return;

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      const ok = await onSave(project.last_session_id, {
        summary: String(formData.get("summary") ?? "").trim(),
        next_step: String(formData.get("next_step") ?? "").trim(),
        context_links: String(formData.get("context_links") ?? "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      });
      if (ok) onClose();
    } finally {
      setSubmitting(false);
    }
  }

  if (!open || !project.last_session_id) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="checkpoint-dialog-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl sm:p-7"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <VibiMark className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">Editar checkpoint</p>
              <h2 className="mt-2 text-2xl font-semibold" id="checkpoint-dialog-title">
                Ajusta el próximo paso
              </h2>
              <p className="mt-1 text-xs text-muted-soft">{project.name}</p>
            </div>
          </div>
          <button
            aria-label="Cerrar"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-xl text-muted transition hover:bg-canvas hover:text-ink"
            disabled={submitting}
            onClick={onClose}
            type="button"
          >
            ×
          </button>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium">
            ¿Qué avanzaste?
            <textarea
              autoFocus
              className={textareaClass}
              defaultValue={project.last_summary ?? ""}
              disabled={disabled || submitting}
              maxLength={2000}
              name="summary"
              placeholder="Resume el cambio concreto que hiciste..."
              required
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Próximo paso exacto
            <textarea
              className={textareaClass}
              defaultValue={project.last_next_step ?? ""}
              disabled={disabled || submitting}
              maxLength={1000}
              name="next_step"
              placeholder="La primera acción concreta que harás al volver..."
              required
            />
          </label>

          <label className="block space-y-2 text-sm font-medium">
            Enlaces o contexto clave <span className="font-normal text-muted-soft">(uno por línea)</span>
            <textarea
              className={fieldClass}
              defaultValue={(project.last_context_links ?? []).join("\n")}
              disabled={disabled || submitting}
              name="context_links"
              placeholder="URL, rama, archivo o nota"
            />
          </label>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              className={`${secondaryButtonClass} sm:w-auto`}
              disabled={submitting}
              onClick={onClose}
              type="button"
            >
              Cancelar
            </button>
            <button className={`${primaryButtonClass} sm:w-auto`} disabled={disabled || submitting}>
              {submitting ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
