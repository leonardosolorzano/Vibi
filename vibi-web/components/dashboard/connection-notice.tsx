export function ConnectionNotice({
  busy,
  onRetry,
}: {
  busy: boolean;
  onRetry: () => void;
}) {
  return (
    <section
      className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200 sm:flex-row sm:items-center sm:justify-between"
      role="status"
    >
      <div>
        <p className="font-semibold">No pudimos abrir tu espacio de trabajo.</p>
        <p className="mt-1 text-amber-800 dark:text-amber-300/90">
          Puedes seguir viendo el dashboard. Reintenta cuando la API esté disponible.
        </p>
      </div>
      <button
        className="rounded-lg border border-amber-300 bg-white px-3 py-2 font-semibold transition hover:bg-amber-100 disabled:opacity-60 dark:border-amber-800 dark:bg-transparent dark:hover:bg-amber-900/30"
        disabled={busy}
        onClick={onRetry}
        type="button"
      >
        {busy ? "Reintentando..." : "Reintentar"}
      </button>
    </section>
  );
}
