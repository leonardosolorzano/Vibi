import { VibiLogo } from "@/components/ui/vibi-logo";

export function WorkspaceLoading() {
  return (
    <main className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-4 text-sm text-muted">
        <VibiLogo className="h-10 w-auto" />
        <p>Abriendo tu espacio de trabajo...</p>
      </div>
    </main>
  );
}
