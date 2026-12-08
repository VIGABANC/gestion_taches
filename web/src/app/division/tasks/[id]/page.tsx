import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StatusBadge } from '@/components/admin/status-badge';
import { StatusUpdateForm } from '@/components/division/status-update-form';
import { loadTaskStatusHistory, requireDivisionViewer } from '@/lib/division-data';
import { findTaskForViewer } from '@/lib/task-access';
import { STATUS_ORDER } from '@/lib/task-status';
import { formatDueDate } from '@/lib/text';

type TaskDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function DivisionTaskDetailPage({ params }: TaskDetailPageProps) {
  const viewer = await requireDivisionViewer();
  const { id } = await params;
  const taskId = Number(id);
  if (!Number.isInteger(taskId) || taskId <= 0) notFound();

  const task = await findTaskForViewer(taskId, viewer);
  if (!task) notFound();

  const history = await loadTaskStatusHistory(taskId);
  const currentStatus = history[0]?.label ?? 'En attente';
  const statusOptions = STATUS_ORDER.filter((status) => status !== currentStatus);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Link href="/division/tasks" className="text-sm font-medium text-primary hover:underline">
        Back to tasks
      </Link>

      <header className="flex flex-col gap-3">
        <h1 className="text-2xl font-semibold text-foreground">{task.name}</h1>
        <StatusBadge status={currentStatus} />
        <Link href={`/division/tasks/${task.id}/history`} className="text-sm font-medium text-primary hover:underline">
          View task history
        </Link>
      </header>

      <dl className="grid gap-4 rounded-xl bg-card p-6 shadow-sm md:grid-cols-2">
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">Due Date</dt>
          <dd className="text-foreground">{formatDueDate(task.dueDate)}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-sm text-muted-foreground">Finish Date</dt>
          <dd className="text-foreground">{task.finDate ? formatDueDate(task.finDate) : 'Not completed'}</dd>
        </div>
        <div className="flex flex-col gap-1 md:col-span-2">
          <dt className="text-sm text-muted-foreground">Description</dt>
          <dd className="whitespace-pre-line text-foreground">
            {task.description || 'Aucune description disponible'}
          </dd>
        </div>
      </dl>

      <StatusUpdateForm taskId={task.id} options={statusOptions} />

      <section aria-labelledby="status-history-heading" className="flex flex-col gap-3">
        <h2 id="status-history-heading" className="text-lg font-semibold text-foreground">
          Status History
        </h2>
        {history.length === 0 ? (
          <p className="text-muted-foreground">No status changes yet</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-xl bg-card shadow-sm">
            {history.map((entry) => (
              <li key={entry.id} className="flex items-center justify-between gap-4 p-4">
                <StatusBadge status={entry.label} />
                <time dateTime={entry.dateChanged} className="text-sm text-muted-foreground">
                  {new Date(entry.dateChanged).toLocaleString('en-US', { timeZone: 'UTC' })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
