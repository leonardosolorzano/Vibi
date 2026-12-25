"use client";

import { useState } from "react";

import { AuthDialog } from "@/components/auth/auth-dialog";
import { ErrorBanner } from "@/components/ui/error-banner";
import { useElapsedTime } from "@/hooks/use-elapsed-time";
import { useWorkspace } from "@/hooks/use-workspace";

import type { Project } from "@/types/vibi";

import { ActiveSessionCard } from "./active-session-card";
import { CheckpointDialog } from "./checkpoint-dialog";
import { ConnectionNotice } from "./connection-notice";
import { DashboardHeader } from "./dashboard-header";
import { NewProjectCard } from "./new-project-card";
import { NewSessionCard } from "./new-session-card";
import { ProjectsGrid } from "./projects-grid";
import { QuickReentryCard } from "./quick-reentry-card";
import { WorkspaceLoading } from "./workspace-loading";

export function VibiDashboard() {
  const workspace = useWorkspace();
  const now = useElapsedTime(Boolean(workspace.activeSession));
  const [authOpen, setAuthOpen] = useState(false);
  const [intention, setIntention] = useState("");
  const [autoIntention, setAutoIntention] = useState(false);
  const [editingCheckpoint, setEditingCheckpoint] = useState<Project | null>(null);

  if (!workspace.ready) return <WorkspaceLoading />;

  const actionsDisabled = workspace.busy || !workspace.hasSession;

  function handleSelectProject(projectId: string) {
    if (autoIntention) {
      setIntention("");
      setAutoIntention(false);
    }
    workspace.selectProject(projectId);
  }

  function handleIntentionChange(value: string) {
    setIntention(value);
    setAutoIntention(false);
  }

  function resumeFromCheckpoint(project: Project) {
    if (autoIntention) setIntention("");
    workspace.selectProject(project.id);
    if (project.last_next_step) {
      setIntention(project.last_next_step);
      setAutoIntention(true);
    }
    window.requestAnimationFrame(() => {
      const field = document.getElementById("intention") as HTMLTextAreaElement | null;
      field?.focus({ preventScroll: false });
      field?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  if (workspace.activeSession) {
    return (
      <main className="min-h-screen">
        <ActiveSessionCard
          session={workspace.activeSession}
          now={now}
          onAddInterruption={workspace.addInterruption}
          onSaveCheckpoint={workspace.saveCheckpoint}
          onCancel={workspace.cancelActiveSession}
          onOpenAuth={() => setAuthOpen(true)}
          onSignOut={() => void workspace.signOut()}
          busy={workspace.busy}
          isGuest={workspace.isGuest}
          email={workspace.user?.email ?? null}
          error={workspace.error}
        />

        <AuthDialog
          onAuthenticate={workspace.authenticate}
          onClose={() => setAuthOpen(false)}
          onContinueAsGuest={() => {
            setAuthOpen(false);
            if (!workspace.hasSession) void workspace.connectAsGuest();
          }}
          open={authOpen}
        />
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <DashboardHeader
        busy={workspace.busy}
        email={workspace.user?.email ?? null}
        isGuest={workspace.isGuest}
        onOpenAuth={() => setAuthOpen(true)}
        onSignOut={() => void workspace.signOut()}
      />

      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.65fr)] lg:py-12">
        <section>
          <div className="mb-8">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-moss">
              Tu espacio de trabajo
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Haz sitio para pensar.</h1>
            <p className="mt-3 max-w-xl leading-7 text-muted">
              Menos cambio de contexto. Más claridad sobre lo que sigue.
            </p>
          </div>

          {workspace.error && (
            <div className="mb-5">
              <ErrorBanner message={workspace.error} />
            </div>
          )}

          {!workspace.hasSession && (
            <ConnectionNotice
              busy={workspace.busy}
              onRetry={() => void workspace.connectAsGuest()}
            />
          )}

          <NewSessionCard
            disabled={actionsDisabled}
            intention={intention}
            onIntentionChange={handleIntentionChange}
            onSelectProject={handleSelectProject}
            onStart={workspace.startSession}
            projects={workspace.projects}
            selectedProject={workspace.selectedProject}
          />

          <ProjectsGrid
            disabled={actionsDisabled}
            onDelete={workspace.deleteProject}
            onResume={resumeFromCheckpoint}
            onSelect={handleSelectProject}
            onUpdate={workspace.updateProject}
            projects={workspace.projects}
            selectedProjectId={workspace.selectedProject?.id ?? ""}
          />
        </section>

        <aside className="space-y-5">
          <QuickReentryCard
            onEditCheckpoint={setEditingCheckpoint}
            onResume={resumeFromCheckpoint}
            project={workspace.selectedProject}
          />
          <NewProjectCard disabled={actionsDisabled} onCreate={workspace.createProject} />
          <p className="px-1 text-xs leading-5 text-muted-soft">
            Vibi guarda la intención, las distracciones y el siguiente paso. Tu foco sigue siendo tuyo.
          </p>
        </aside>
      </div>

      {editingCheckpoint && (
        <CheckpointDialog
          disabled={actionsDisabled}
          onClose={() => setEditingCheckpoint(null)}
          onSave={workspace.editCheckpoint}
          open
          project={editingCheckpoint}
        />
      )}

      <AuthDialog
        onAuthenticate={workspace.authenticate}
        onClose={() => setAuthOpen(false)}
        onContinueAsGuest={() => {
          setAuthOpen(false);
          if (!workspace.hasSession) void workspace.connectAsGuest();
        }}
        open={authOpen}
      />
    </main>
  );
}
