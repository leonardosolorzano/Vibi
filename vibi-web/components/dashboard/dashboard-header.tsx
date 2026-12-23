import { ThemeToggle } from "@/components/ui/theme-toggle";

export function DashboardHeader({
  email,
  isGuest,
  busy,
  onOpenAuth,
  onSignOut,
}: {
  email: string | null;
  isGuest: boolean;
  busy: boolean;
  onOpenAuth: () => void;
  onSignOut: () => void;
}) {
  const label = isGuest ? "Espacio de invitado" : email;
  const initial = (email ?? "v").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
        <a className="flex items-center gap-2.5 font-bold tracking-tight" href="#">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-moss text-base text-white dark:text-[#07110b]">v</span>
          <span className="text-lg">
            vibi<span className="text-moss">.</span>
          </span>
        </a>

        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="hidden min-w-0 items-center gap-2 rounded-full border border-line bg-canvas/70 px-2.5 py-1.5 sm:flex">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-moss text-xs font-bold text-white dark:text-[#07110b]">
              {initial}
            </span>
            <span className="max-w-48 truncate text-xs font-medium text-muted" title={label ?? ""}>
              {label}
            </span>
          </div>

          <ThemeToggle />

          {isGuest ? (
            <button
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-moss transition hover:bg-moss-soft"
              onClick={onOpenAuth}
              type="button"
            >
              Iniciar sesión
            </button>
          ) : (
            <button
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-semibold text-muted transition hover:bg-canvas hover:text-ink disabled:opacity-60"
              disabled={busy}
              onClick={onSignOut}
              title="Cerrar sesión"
              type="button"
            >
              <svg aria-hidden="true" fill="none" height="15" viewBox="0 0 24 24" width="15">
                <path
                  d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.8"
                />
              </svg>
              <span className="hidden sm:inline">Cerrar sesión</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
