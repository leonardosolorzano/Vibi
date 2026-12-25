"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { fieldClass, primaryButtonClass, secondaryButtonClass } from "@/lib/styles";
import { getErrorMessage } from "@/lib/errors";
import type { AuthMode } from "@/types/vibi";

import { ErrorBanner } from "@/components/ui/error-banner";
import { VibiMark } from "@/components/ui/vibi-logo";

export function AuthDialog({
  open,
  onAuthenticate,
  onClose,
  onContinueAsGuest,
}: {
  open: boolean;
  onAuthenticate: (mode: AuthMode, email: string, password: string) => Promise<void>;
  onClose: () => void;
  onContinueAsGuest: () => void;
}) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) setError("");
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !submitting) onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, submitting]);

  if (!open) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    setSubmitting(true);
    setError("");
    try {
      await onAuthenticate(
        mode,
        String(formData.get("email") ?? ""),
        String(formData.get("password") ?? ""),
      );
      onClose();
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode() {
    setError("");
    setMode((current) => (current === "register" ? "login" : "register"));
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
      role="presentation"
    >
      <section
        aria-labelledby="auth-title"
        aria-modal="true"
        className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl sm:p-8"
        role="dialog"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <VibiMark className="h-9 w-9 shrink-0" />
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-moss">Cuenta opcional</p>
              <h2 className="mt-2 text-2xl font-semibold" id="auth-title">
                {mode === "register" ? "Crea tu cuenta" : "Entra a tu cuenta"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Vibi funciona sin cuenta. Inicia sesión solo si quieres recuperar tu contexto en otros
                dispositivos.
              </p>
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

        {error && (
          <div className="mt-5">
            <ErrorBanner message={error} />
          </div>
        )}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <label className="block space-y-2 text-sm font-medium">
            Correo electrónico
            <input
              autoComplete="email"
              className={fieldClass}
              disabled={submitting}
              name="email"
              required
              type="email"
            />
          </label>
          <label className="block space-y-2 text-sm font-medium">
            Contraseña
            <input
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              className={fieldClass}
              disabled={submitting}
              minLength={8}
              name="password"
              required
              type="password"
            />
            {mode === "register" && (
              <span className="block text-xs font-normal text-muted-soft">Al menos 8 caracteres.</span>
            )}
          </label>
          <button className={`${primaryButtonClass} w-full`} disabled={submitting}>
            {submitting ? "Un momento..." : mode === "register" ? "Crear cuenta" : "Iniciar sesión"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-soft">
          <span className="h-px flex-1 bg-line" />
          o
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          className={`${secondaryButtonClass} w-full`}
          disabled={submitting}
          onClick={onContinueAsGuest}
          type="button"
        >
          Seguir sin cuenta
        </button>

        <p className="mt-6 text-center text-sm text-muted">
          {mode === "register" ? "¿Ya tienes una cuenta?" : "¿Primera vez en Vibi?"}{" "}
          <button
            className="font-semibold text-moss underline decoration-moss/40 underline-offset-2 disabled:opacity-60"
            disabled={submitting}
            onClick={switchMode}
            type="button"
          >
            {mode === "register" ? "Inicia sesión" : "Crea tu cuenta"}
          </button>
        </p>
      </section>
    </div>
  );
}
