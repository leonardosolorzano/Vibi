import { cardClass } from "@/lib/styles";
import type { Project } from "@/types/vibi";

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
  onSelect,
}: {
  projects: Project[];
  selectedProjectId: string;
  onSelect: (projectId: string) => void;
}) {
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
              <button
                key={project.id}
                className={`${cardClass} p-4 text-left transition hover:-translate-y-0.5 hover:border-moss/40 ${
                  isSelected ? "border-moss/50 ring-1 ring-moss/20" : ""
                }`}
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
                    <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-moss">Al retomar</p>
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
            );
          })}
        </div>
      )}
    </section>
  );
}
