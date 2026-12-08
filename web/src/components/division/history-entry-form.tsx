'use client';

import { useActionState } from 'react';
import { addHistoryEntry, type TaskActionState } from '@/app/division/actions';

type HistoryEntryFormProps = {
  taskId: number;
};

const initialState: TaskActionState = {};

export function HistoryEntryForm({ taskId }: HistoryEntryFormProps) {
  const [state, formAction, pending] = useActionState(addHistoryEntry, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-3 rounded-xl bg-card p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-foreground">Add New History Entry</h2>
      <input type="hidden" name="taskId" value={taskId} />
      <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
        Description
        <textarea
          name="description"
          required
          maxLength={5000}
          rows={4}
          placeholder="Enter history description..."
          className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
        Attached document (optional)
        <input
          type="file"
          name="file"
          accept=".pdf,.doc,.docx,.txt"
          className="text-sm text-muted-foreground file:mr-3 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:py-2 file:font-medium file:text-secondary-foreground"
        />
        <span className="text-xs font-normal text-muted-foreground">PDF, DOC, DOCX or TXT, up to 2 MB</span>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? 'Adding...' : 'Add History'}
        </button>
        {state.error && (
          <p role="alert" className="text-sm text-error">
            {state.error}
          </p>
        )}
        {state.saved && (
          <p role="status" className="text-sm text-success">
            History entry added
          </p>
        )}
      </div>
    </form>
  );
}
