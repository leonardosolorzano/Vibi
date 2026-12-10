"use client";

import { useState } from "react";
import type { FormEvent } from "react";

import { cardClass, fieldClass, secondaryButtonClass } from "@/lib/styles";
import type { NewProjectInput } from "@/types/vibi";

export function NewProjectCard({
  disabled,
  onCreate,
}: {
  disabled: boolean;
  onCreate: (input: NewProjectInput) => Promise<boolean>;
}) {
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    setSubmitting(true);
    try {
      const created = await onCreate({
        name: String(formData.get("name") ?? "").trim(),
        description: String(formData.get("description") ?? "").trim(),
        color: String(formData.get("color") ?? ""),
      });

      if (created) form.reset();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className={`${cardClass} p-5`}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-soft">Nuevo proyecto</p>
      <h2 className="mb-4 mt-1 text-lg font-semibold">Dale un lugar a tu trabajo</h2>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <input
          className={fieldClass}
          disabled={disabled || submitting}
          maxLength={120}
          name="name"
          placeholder="Nombre del proyecto"
          required
        />
        <textarea
          className={`${fieldClass} min-h-20 resize-y`}
          disabled={disabled || submitting}
          maxLength={500}
          name="description"
          placeholder="Descripción breve (opcional)"
        />
        <label className="flex items-center gap-3 text-sm text-muted">
          Color
          <input
            className="h-9 w-12 cursor-pointer rounded-lg border-0 bg-transparent p-0"
            defaultValue="#315c46"
            disabled={disabled || submitting}
            name="color"
            type="color"
          />
        </label>
        <button className={`${secondaryButtonClass} w-full`} disabled={disabled || submitting}>
          {submitting ? "Creando..." : "Crear proyecto"}
        </button>
      </form>
    </section>
  );
}
