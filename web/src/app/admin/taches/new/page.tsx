import { asc } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { divisions } from '@/db/schema';
import { CreateTaskForm, type TaskDivisionOption } from '@/components/admin/create-task-form';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

async function loadTaskDivisionOptions(): Promise<TaskDivisionOption[]> {
  return getDb()
    .select({ id: divisions.id, name: divisions.name, responsable: divisions.responsable })
    .from(divisions)
    .orderBy(asc(divisions.name));
}

export default async function AdminNewTaskPage() {
  const viewer = await getViewer();
  if (!viewer || !canManageAccounts(viewer)) redirect('/');

  const divisionOptions = await loadTaskDivisionOptions();
  const today = new Date().toISOString().split('T')[0];

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold text-foreground">Ajouter une tâche pour la division</h1>
      <CreateTaskForm divisions={divisionOptions} today={today} />
    </main>
  );
}
