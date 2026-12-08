'use client';

import { useActionState } from 'react';
import { updateTaskStatus, type TaskActionState } from '@/app/division/actions';

type StatusUpdateFormProps = {
  taskId: number;
  options: readonly string[];
};

const initialState: TaskActionState = {};

export function StatusUpdateForm({ taskId, options }: StatusUpdateFormProps) {
  const [state, formAction, pending] = useActionState(updateTaskStatus, initialState);

  return (
    <form
      action={formAction}
      className="flex flex-col gap-3 rounded-xl bg-card p-6 shadow-sm md:flex-row md:items-end"
    >
      <input type="hidden" name="taskId" value={taskId} />
      <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-foreground">
        Update Status
        <select
          name="status"
          required
          defaultValue=""
          className="rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        >
          <option value="" disabled>
            Select new status
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? 'Updating...' : 'Update Status'}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-error md:basis-full">
          {state.error}
        </p>
      )}
    </form>
  );
}
