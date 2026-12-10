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
  return (
    <header className="border-b border-line bg-surface/80">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5">
        <a className="flex items-center gap-2.5 font-bold tracking-tight" href="#">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-moss text-lg text-white dark:text-[#13261b]">v</span>
          <span className="text-xl">
            vibi<span className="text-moss">.</span>
          </span>
        </a>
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
  );
}
