"use client";

import { useState } from "react";

import { formatSavedAtExact, formatSavedAtRelative } from "@/lib/format";
import { cardClass, primaryButtonClass } from "@/lib/styles";
import type { Project } from "@/types/vibi";

const statusMeta = {
  completed: { label: "Completado", dot: "bg-blue-500", text: "text-blue-700 dark:text-blue-300" },
  partial: { label: "Parcial", dot: "bg-amber-500", text: "text-amber-700 dark:text-amber-300" },
  blocked: { label: "Bloqueado", dot: "bg-red-500", text: "text-red-700 dark:text-red-300" },
} as const;

function toHttpUrl(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // The text remains selectable if the Clipboard API is unavailable.
    }
  }

  return (
    <button
      className="shrink-0 rounded-md px-2 py-1 text-[11px] font-semibold text-muted transition hover:bg-canvas"
      onClick={() => void copy()}
      type="button"
    >
      {copied ? "Copiado" : "Copiar"}
    </button>
  );
}

export function QuickReentryCard({
  project,
  onResume,
  onEditCheckpoint,
}: {
  project: Project | null;
  onResume: (project: Project) => void;
  onEditCheckpoint: (project: Project) => void;
}) {
  return (
    <section className={`${cardClass} overflow-hidden`}>
      <div className="bg-moss-soft px-5 py-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">Reentrada rápida</p>
          {project && (
            <span className="inline-flex min-w-0 items-center gap-1.5 text-xs font-medium text-muted">
              <span
                className="h-2 w-2 shrink-0 rounded-full ring-1 ring-black/10 dark:ring-white/25"
                style={{ backgroundColor: project.color || "rgb(var(--moss))" }}
              />
              <span className="truncate">{project.name}</span>
            </span>
          )}
        </div>
        <h2 className="mt-1 text-lg font-semibold">Empieza por aquí</h2>
      </div>

      <div className="p-5">
        {project?.last_next_step ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-semibold text-muted">{project.name}</p>
              {project.last_status && (
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${statusMeta[project.last_status].text}`}>
                  <span className={`h-2 w-2 rounded-full ${statusMeta[project.last_status].dot}`} />
                  {statusMeta[project.last_status].label}
                </span>
              )}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-moss">Próximo paso</p>
              {project.last_session_id && (
                <button
                  className="rounded-md px-2 py-1 text-xs font-semibold text-muted transition hover:bg-canvas hover:text-ink"
                  onClick={() => onEditCheckpoint(project)}
                  type="button"
                >
                  Editar
                </button>
              )}
            </div>
            <p className="mt-1 text-lg font-medium leading-7">{project.last_next_step}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                className={`${primaryButtonClass} min-h-11 px-4 py-2.5`}
                onClick={() => onResume(project)}
                type="button"
              >
                Usar como intención
              </button>
              <CopyButton value={project.last_next_step} />
            </div>

            {project.last_summary && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-muted-soft">
                  Último avance
                </p>
                <p className="mt-2 text-sm leading-6 text-muted">{project.last_summary}</p>
              </div>
            )}

            {project.last_context_links.length > 0 && (
              <div className="mt-4 space-y-2">
                {project.last_context_links.map((link, index) => {
                  const key = `${link}-${index}`;
                  const href = toHttpUrl(link);

                  if (!href) {
                    return (
                      <div
                        className="flex items-center gap-2 rounded-lg bg-canvas px-2.5 py-1.5"
                        key={key}
                      >
                        <code className="min-w-0 flex-1 truncate text-sm text-muted">
                          ↗ {link}
                        </code>
                        <CopyButton value={link} />
                      </div>
                    );
                  }

                  return (
                    <div className="flex items-center gap-2" key={key}>
                      <a
                        className="min-w-0 flex-1 truncate text-sm font-medium text-moss underline decoration-moss/40 underline-offset-2"
                        href={href}
                        rel="noreferrer"
                        target="_blank"
                      >
                        ↗ {link}
                      </a>
                      <CopyButton value={link} />
                    </div>
                  );
                })}
              </div>
            )}

            {project.last_session_at && (
              <p className="mt-4 text-xs text-muted-soft">
                Guardado{" "}
                <time dateTime={project.last_session_at} title={formatSavedAtExact(project.last_session_at)}>
                  {formatSavedAtRelative(project.last_session_at)}
                </time>
              </p>
            )}
          </>
        ) : (
          <p className="text-sm leading-6 text-muted">
            {project
              ? "Cuando cierres un bloque, guarda aquí un próximo paso claro para volver sin arrancar desde cero."
              : "Crea un proyecto y guarda un checkpoint para tener tu próximo paso siempre visible."}
          </p>
        )}
      </div>
    </section>
  );
}
