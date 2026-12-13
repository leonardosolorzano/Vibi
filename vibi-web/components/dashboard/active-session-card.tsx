"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { ErrorBanner } from "@/components/ui/error-banner";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { fieldClass, primaryButtonClass, secondaryButtonClass, selectClass, textareaClass } from "@/lib/styles";
import { formatDuration } from "@/lib/format";
import type { CheckpointInput, FocusSession } from "@/types/vibi";

export function ActiveSessionCard({
  session,
  now,
  onAddInterruption,
  onSaveCheckpoint,
  onOpenAuth,
  onSignOut,
  busy,
  isGuest,
  email,
  error,
}: {
  session: FocusSession;
  now: number;
  onAddInterruption: (note: string) => Promise<boolean>;
  onSaveCheckpoint: (input: CheckpointInput) => Promise<boolean>;
  onOpenAuth: () => void;
  onSignOut: () => void;
  busy: boolean;
  isGuest: boolean;
  email: string | null;
  error: string;
}) {
  const [savingNote, setSavingNote] = useState(false);
  const [savingCheckpoint, setSavingCheckpoint] = useState(false);

  async function handleInterruption(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const note = String(new FormData(form).get("note") ?? "").trim();

    setSavingNote(true);
    try {
      if (await onAddInterruption(note)) form.reset();
    } finally {
      setSavingNote(false);
    }
  }

  async function handleCheckpoint(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setSavingCheckpoint(true);
    try {
      await onSaveCheckpoint({
        status: String(formData.get("status")) as CheckpointInput["status"],
        summary: String(formData.get("summary") ?? ""),
        next_step: String(formData.get("next_step") ?? ""),
        context_links: String(formData.get("context_links") ?? "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),
      });
    } finally {
      setSavingCheckpoint(false);
    }
  }

  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line/70 bg-surface/60 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-2.5 font-bold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-moss text-lg text-white dark:text-[#13261b]">v</span>
            <span className="text-xl">
              vibi<span className="text-moss">.</span>
            </span>
          </div>
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="hidden max-w-56 truncate text-sm text-muted sm:block">
              {isGuest ? "Espacio de invitado" : email}
            </span>
            <ThemeToggle />
            {isGuest ? (
              <button
                className="text-sm font-semibold text-moss hover:text-moss-hover"
                onClick={onOpenAuth}
                type="button"
              >
                Iniciar sesión
              </button>
            ) : (
              <button
                className="text-sm font-semibold text-muted hover:text-ink disabled:opacity-60"
                disabled={busy}
                onClick={onSignOut}
                type="button"
              >
                Cerrar sesión
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-8 sm:py-10">
        {error && (
          <div className="mb-6">
            <ErrorBanner message={error} />
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-8">
          <section className="flex flex-col">
            <div className="relative overflow-hidden rounded-3xl bg-moss-deep px-6 py-10 text-white shadow-sm sm:px-10 sm:py-14">
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/5" />
              <div className="pointer-events-none absolute -bottom-10 left-10 h-32 w-32 rounded-full bg-white/5" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-moss-deep-text">
                Bloque en curso
              </p>
              <p className="mt-6 font-mono text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl">
                {formatDuration(session.started_at, now)}
              </p>
              {session.planned_minutes ? (
                <p className="mt-3 text-sm text-moss-deep-text">
                  Bloque planeado: {session.planned_minutes} minutos
                </p>
              ) : (
                <p className="mt-3 text-sm text-moss-deep-text">Sin límite de tiempo</p>
              )}
              <div className="mt-10 border-t border-white/15 pt-6">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss-deep-text">
                  Tu intención
                </p>
                <h1 className="mt-3 max-w-2xl text-2xl font-semibold leading-9 sm:text-3xl">
                  {session.intention}
                </h1>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-6">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-semibold">Estacionamiento mental</h2>
                  <p className="mt-1 text-sm text-muted">
                    Anota una distracción y vuelve a tu intención.
                  </p>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-canvas text-moss">✎</span>
              </div>

              <form className="flex flex-col gap-2 sm:flex-row" onSubmit={handleInterruption}>
                <input
                  className={fieldClass}
                  disabled={savingNote}
                  maxLength={500}
                  name="note"
                  placeholder="¿Qué necesitas recordar después?"
                  required
                />
                <button className={secondaryButtonClass} disabled={savingNote}>
                  {savingNote ? "Guardando..." : "Aparcar"}
                </button>
              </form>

              {session.interruption_notes.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {session.interruption_notes.map((note, index) => (
                    <li
                      className="rounded-lg bg-canvas px-3 py-2 text-sm text-muted"
                      key={`${note}-${index}`}
                    >
                      {note}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-line bg-surface p-5 shadow-sm sm:p-7">
            <form className="space-y-4" onSubmit={handleCheckpoint}>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">Cerrar el bloque</p>
                <h2 className="mt-1 text-xl font-semibold">Deja el hilo preparado</h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  Guarda lo esencial para que volver sea fácil.
                </p>
              </div>

              <label className="block space-y-2 text-sm font-medium">
                Estado
                <div className="relative">
                  <select className={selectClass} disabled={savingCheckpoint} name="status" defaultValue="completed">
                    <option value="completed">Completado</option>
                    <option value="partial">Parcial</option>
                    <option value="blocked">Bloqueado</option>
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
                ¿Qué avanzaste?
                <textarea
                  className={textareaClass}
                  disabled={savingCheckpoint}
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
                  disabled={savingCheckpoint}
                  maxLength={1000}
                  name="next_step"
                  placeholder="La primera acción concreta que harás al volver..."
                  required
                />
              </label>

              <label className="block space-y-2 text-sm font-medium">
                Enlaces o contexto clave{" "}
                <span className="font-normal text-muted-soft">(uno por línea)</span>
                <textarea
                  className={textareaClass}
                  disabled={savingCheckpoint}
                  name="context_links"
                  placeholder="URL, rama, archivo o nota"
                />
              </label>

              <button className={`${primaryButtonClass} w-full`} disabled={savingCheckpoint}>
                {savingCheckpoint ? "Guardando checkpoint..." : "Guardar checkpoint y cerrar"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}
