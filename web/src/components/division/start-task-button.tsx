'use client';

import { useActionState } from 'react';
import { startTask, type TaskActionState } from '@/app/division/actions';

type StartTaskButtonProps = {
  taskId: number;
};

const initialState: TaskActionState = {};

export function StartTaskButton({ taskId }: StartTaskButtonProps) {
  const [state, formAction, pending] = useActionState(startTask, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="taskId" value={taskId} />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? 'Starting...' : 'Start Task'}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-error">
          {state.error}
        </p>
      )}
    </form>
  );
}
