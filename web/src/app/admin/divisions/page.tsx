import { asc, sql } from 'drizzle-orm';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { DeleteDivisionButton } from '@/components/admin/delete-division-button';
import { DivisionForm } from '@/components/admin/division-form';
import { getDb } from '@/db';
import { divisions, tasks } from '@/db/schema';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

type DivisionsPageProps = {
  searchParams: Promise<{ edit?: string }>;
};

export default async function DivisionsPage({ searchParams }: DivisionsPageProps) {
  const viewer = await getViewer();
  if (!viewer || !canManageAccounts(viewer)) redirect('/');

  const { edit } = await searchParams;
  const db = getDb();
  const [divisionRows, taskCounts] = await Promise.all([
    db
      .select({ id: divisions.id, name: divisions.name, responsable: divisions.responsable })
      .from(divisions)
      .orderBy(asc(divisions.name)),
    db
      .select({ divisionId: tasks.divisionId, total: sql<number>`count(*)::int` })
      .from(tasks)
      .groupBy(tasks.divisionId),
  ]);

  const tasksByDivision = new Map(taskCounts.map((row) => [row.divisionId, row.total]));
  const editing = divisionRows.find((division) => String(division.id) === edit);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold text-foreground">Division Management</h1>

      <section aria-labelledby="division-form-heading" className="flex flex-col gap-3 rounded-xl bg-card p-6 shadow-sm">
        <h2 id="division-form-heading" className="text-lg font-semibold text-foreground">
          {editing ? `Edit ${editing.name}` : 'Add a division'}
        </h2>
        <DivisionForm key={editing?.id ?? 'new'} division={editing} />
        {editing && (
          <Link href="/admin/divisions" className="text-sm text-primary hover:underline">
            Cancel
          </Link>
        )}
      </section>

      <div className="overflow-x-auto rounded-xl bg-card shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">Name</th>
              <th scope="col" className="px-4 py-3 font-medium">Responsible</th>
              <th scope="col" className="px-4 py-3 font-medium">Tasks</th>
              <th scope="col" className="px-4 py-3 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {divisionRows.map((division) => (
              <tr key={division.id}>
                <td className="px-4 py-3 text-foreground">{division.name}</td>
                <td className="px-4 py-3 text-foreground">{division.responsable}</td>
                <td className="px-4 py-3 tabular-nums text-foreground">{tasksByDivision.get(division.id) ?? 0}</td>
                <td className="flex gap-4 px-4 py-3">
                  <Link
                    href={`/admin/divisions?edit=${division.id}`}
                    className="text-sm font-medium text-primary hover:underline"
                  >
                    Edit
                  </Link>
                  <DeleteDivisionButton id={division.id} name={division.name} />
                </td>
              </tr>
            ))}
            {divisionRows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                  No divisions yet
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
