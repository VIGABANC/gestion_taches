'use client';

import { deleteDivision } from '@/app/admin/divisions/actions';

type DeleteDivisionButtonProps = {
  id: number;
  name: string;
};

export function DeleteDivisionButton({ id, name }: DeleteDivisionButtonProps) {
  return (
    <form
      action={deleteDivision}
      onSubmit={(event) => {
        if (!window.confirm(`Delete the division "${name}" and all of its tasks?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className="text-sm font-medium text-error hover:underline">
        Delete
      </button>
    </form>
  );
}
