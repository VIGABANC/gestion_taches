'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { createDivisionTask, type CreateTaskState } from '@/app/admin/taches/actions';

export type TaskDivisionOption = {
  id: number;
  name: string;
  responsable: string;
};

type CreateTaskFormProps = {
  divisions: TaskDivisionOption[];
  today: string;
};

const initialState: CreateTaskState = {};

export function CreateTaskForm({ divisions, today }: CreateTaskFormProps) {
  const [state, formAction, pending] = useActionState(createDivisionTask, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-sm">
        <legend className="text-lg font-semibold text-foreground">Détails de la tâche</legend>
        <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
          Titre*
          <input
            type="text"
            name="title"
            required
            maxLength={255}
            placeholder="Entrez le titre de la tâche"
            className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
          Description*
          <textarea
            name="description"
            required
            maxLength={255}
            rows={4}
            placeholder="Décrivez la tâche en détail"
            className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </label>
      </fieldset>

      <fieldset className="flex flex-col gap-3 rounded-xl bg-card p-6 shadow-sm">
        <legend className="text-lg font-semibold text-foreground">Division Assignment</legend>
        {divisions.length === 0 ? (
          <p className="text-muted-foreground">No divisions yet. Create one before adding a task.</p>
        ) : (
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground">Select Division(s)*</span>
            {divisions.map((division) => (
              <label
                key={division.id}
                className="flex flex-wrap items-center gap-3 rounded-md border border-border p-3 text-foreground has-[:checked]:border-primary has-[:checked]:bg-primary/10"
              >
                <input type="radio" name="divisionId" value={division.id} required className="accent-primary" />
                <span className="font-medium">{division.name}</span>
                <span className="ml-auto text-sm text-muted-foreground">{division.responsable}</span>
              </label>
            ))}
          </div>
        )}
      </fieldset>

      <fieldset className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-sm">
        <legend className="text-lg font-semibold text-foreground">Task Timeline</legend>
        <div className="flex flex-col gap-4 sm:flex-row">
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-foreground">
            Start Date*
            <input
              type="date"
              name="startDate"
              required
              min={today}
              className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
          <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-foreground">
            End Date*
            <input
              type="date"
              name="endDate"
              required
              min={today}
              className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </label>
        </div>
      </fieldset>

      <label className="flex flex-col gap-1 rounded-xl bg-card p-6 text-sm font-medium text-foreground shadow-sm">
        Documentation*
        <input
          type="file"
          name="file"
          required
          accept=".pdf,.doc,.docx,.txt"
          className="text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-primary-foreground"
        />
        <span className="text-xs font-normal text-muted-foreground">PDF, DOC, DOCX or TXT, up to 2 MB</span>
      </label>

      <div className="flex flex-wrap items-center justify-end gap-3">
        {state.error && (
          <p role="alert" className="mr-auto text-sm text-error">
            {state.error}
          </p>
        )}
        <Link href="/admin" className="rounded-md border border-border px-4 py-2 font-medium text-foreground hover:bg-muted">
          Cancel
        </Link>
        <button
          type="submit"
          disabled={pending || divisions.length === 0}
          className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? 'Saving...' : 'Save Task'}
        </button>
      </div>
    </form>
  );
}
