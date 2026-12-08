import { redirect } from 'next/navigation';
import { DivisionTaskList } from '@/components/division/division-task-list';
import { loadDivisionOverview, requireDivisionViewer } from '@/lib/division-data';

export default async function DivisionTasksPage() {
  const viewer = await requireDivisionViewer();
  const overview = await loadDivisionOverview(viewer.divisionId);
  if (!overview.division) redirect('/');

  const pendingTasks = overview.tasks.filter((task) => task.latestStatus === 'En attente');

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold text-foreground">Pending Tasks for {overview.division.name}</h1>
      <DivisionTaskList tasks={pendingTasks} />
    </main>
  );
}
