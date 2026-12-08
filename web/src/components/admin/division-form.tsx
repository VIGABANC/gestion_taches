'use client';

import { useActionState } from 'react';
import { saveDivision, type DivisionFormState } from '@/app/admin/divisions/actions';

type DivisionFormProps = {
  division?: { id: number; name: string; responsable: string };
};

const initialState: DivisionFormState = {};

export function DivisionForm({ division }: DivisionFormProps) {
  const [state, formAction, pending] = useActionState(saveDivision, initialState);
  const inputClassName =
    'rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30';

  return (
    <form action={formAction} className="grid gap-3 md:grid-cols-4">
      {division && <input type="hidden" name="id" value={division.id} />}
      <input
        name="name"
        aria-label="Division Name"
        placeholder="Division Name"
        defaultValue={division?.name}
        required
        className={inputClassName}
      />
      <input
        name="responsable"
        aria-label="Responsible Person"
        placeholder="Responsible Person"
        defaultValue={division?.responsable}
        required
        className={inputClassName}
      />
      <input
        name="password"
        type="password"
        aria-label="Password"
        placeholder={division ? 'New password (leave blank to keep)' : 'Password'}
        required={!division}
        autoComplete="new-password"
        className={inputClassName}
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground transition-colors hover:bg-primary-hover disabled:opacity-60"
      >
        {division ? 'Update Division' : 'Add Division'}
      </button>
      {state.error && (
        <p role="alert" className="text-sm text-error md:col-span-4">
          {state.error}
        </p>
      )}
    </form>
  );
}
