import { redirect } from 'next/navigation';
import { loadDivisionOverview, loadRecentDocuments, requireDivisionViewer } from '@/lib/division-data';
import { STATUS_ORDER } from '@/lib/task-status';

export default async function DivisionDashboardPage() {
  const viewer = await requireDivisionViewer();
  const [overview, recentDocuments] = await Promise.all([
    loadDivisionOverview(viewer.divisionId),
    loadRecentDocuments(viewer.divisionId),
  ]);
  if (!overview.division) redirect('/');

  const { division, tasks, recentActivity } = overview;
  const countWithStatus = (label: string) => tasks.filter((task) => task.latestStatus === label).length;
  const totalDocuments = tasks.reduce((sum, task) => sum + task.documentCount, 0);

  const statCards = [
    { label: 'Total des tâches', value: tasks.length },
    { label: 'En cours', value: countWithStatus('En Cours') },
    { label: 'Terminées', value: countWithStatus('Terminé') },
    { label: 'Documents', value: totalDocuments },
  ];
  const distribution = STATUS_ORDER.map((status) => ({ status, count: countWithStatus(status) }));
  const largestCount = Math.max(1, ...distribution.map((row) => row.count));

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 p-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-foreground">Tableau de bord de la division</h1>
        <p className="text-muted-foreground">
          Bienvenue, {division.responsable} ({division.name})
        </p>
      </header>

      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statCards.map((card) => (
          <li key={card.label} className="flex flex-col gap-1 rounded-xl bg-card p-4 shadow-sm">
            <span className="text-sm text-muted-foreground">{card.label}</span>
            <span className="text-3xl font-semibold tabular-nums text-foreground">{card.value}</span>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 md:grid-cols-2">
        <section aria-labelledby="distribution-heading" className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-sm">
          <h2 id="distribution-heading" className="text-lg font-semibold text-foreground">
            Task Distribution
          </h2>
          <ul className="flex flex-col gap-3">
            {distribution.map((row) => (
              <li key={row.status} className="flex flex-col gap-1">
                <div className="flex justify-between text-sm">
                  <span className="text-foreground">{row.status}</span>
                  <span className="tabular-nums text-muted-foreground">{row.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-border" aria-hidden="true">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(row.count / largestCount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="activity-heading" className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-sm">
          <h2 id="activity-heading" className="text-lg font-semibold text-foreground">
            Recent Activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="text-muted-foreground">No activity yet</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {recentActivity.map((entry) => (
                <li key={entry.id} className="flex flex-col gap-1 py-3">
                  <p className="text-foreground">
                    {`Task "${entry.taskName}" status updated to ${entry.label}`}
                  </p>
                  <time dateTime={entry.dateChanged} className="text-xs text-muted-foreground">
                    {new Date(entry.dateChanged).toLocaleString('en-US', { timeZone: 'UTC' })}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section aria-labelledby="documents-heading" className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-sm">
        <h2 id="documents-heading" className="text-lg font-semibold text-foreground">
          Recent Documents
        </h2>
        {recentDocuments.length === 0 ? (
          <p className="text-muted-foreground">Aucun document</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {recentDocuments.map((file) => (
              <li key={file.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="text-foreground">{file.taskName}</span>
                <a href={`/api/documents/${file.id}`} className="text-primary underline-offset-4 hover:underline">
                  {file.path}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
