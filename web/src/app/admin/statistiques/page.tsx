import { redirect } from 'next/navigation';
import { StatisticsCharts } from '@/components/admin/statistics-charts';
import { loadAdminDashboard } from '@/lib/admin-data';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';
import { computeAdminStatistics } from '@/lib/statistics';

export default async function AdminStatisticsPage() {
  const viewer = await getViewer();
  if (!viewer || !canManageAccounts(viewer)) redirect('/');

  const { divisions, tasks } = await loadAdminDashboard();
  const stats = computeAdminStatistics(tasks, divisions.length);
  const overview = [
    { label: 'Total Tasks', value: stats.totalTasks },
    { label: 'Completed Tasks', value: stats.completedTasks },
    { label: 'Active Tasks', value: stats.activeTasks },
    { label: 'Divisions', value: stats.divisionCount },
  ];

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold text-foreground">Tableau de bord</h1>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {overview.map((item) => (
          <div key={item.label} className="rounded-xl bg-card p-5 shadow-sm">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="mt-2 text-3xl font-bold text-foreground">{item.value}</dd>
          </div>
        ))}
      </dl>

      <StatisticsCharts monthlyTasks={stats.monthlyTasks} statusDistribution={stats.statusDistribution} />

      <section aria-labelledby="recent-tasks-title" className="rounded-xl bg-card p-6 shadow-sm">
        <h2 id="recent-tasks-title" className="mb-4 text-lg font-semibold text-foreground">
          Recent Tasks
        </h2>
        {stats.recentTasks.length === 0 ? (
          <p className="text-muted-foreground">Aucune tâche pour le moment.</p>
        ) : (
          <ul className="divide-y divide-border">
            {stats.recentTasks.map((task) => (
              <li key={task.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="font-medium text-foreground">{task.name}</span>
                <span className="text-sm text-muted-foreground">
                  {task.latestStatus} · {task.dueDate}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
