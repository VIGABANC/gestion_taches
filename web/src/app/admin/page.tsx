import { redirect } from 'next/navigation';
import { DivisionCards } from '@/components/admin/division-cards';
import { TaskStatusTabs } from '@/components/admin/task-status-tabs';
import { loadAdminDashboard } from '@/lib/admin-data';
import { getViewer } from '@/lib/session';

export default async function AdminPage() {
  const viewer = await getViewer();
  if (viewer?.role !== 'admin') redirect('/');

  const { divisions, tasks } = await loadAdminDashboard();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-6">
      <h1 className="text-2xl font-semibold text-foreground">Admin Task Dashboard</h1>
      <DivisionCards divisions={divisions} tasks={tasks} />
      <TaskStatusTabs tasks={tasks} divisions={divisions} />
    </main>
  );
}
