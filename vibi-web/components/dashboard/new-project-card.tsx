"use client";

import { useState } from "react";

import type { NewProjectInput } from "@/types/vibi";

import { NewProjectDialog } from "./new-project-dialog";

export function NewProjectCard({
  disabled,
  onCreate,
}: {
  disabled: boolean;
  onCreate: (input: NewProjectInput) => Promise<boolean>;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="flex w-full items-center justify-between gap-3 rounded-2xl border border-dashed border-line-strong bg-surface/60 px-4 py-3.5 text-left transition hover:border-moss/50 hover:bg-moss-soft/40 disabled:opacity-50"
        disabled={disabled}
        onClick={() => setOpen(true)}
        type="button"
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold text-ink">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-moss-soft text-base text-moss">+</span>
          Nuevo proyecto
        </span>
        <span className="text-xs font-medium text-muted-soft">Crear</span>
      </button>

      <NewProjectDialog
        disabled={disabled}
        onCreate={onCreate}
        onClose={() => setOpen(false)}
        open={open}
      />
    </>
  );
}
