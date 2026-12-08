import Link from 'next/link';
import { notFound } from 'next/navigation';
import { HistoryEntryForm } from '@/components/division/history-entry-form';
import { loadTaskHistoryEntries, requireDivisionViewer } from '@/lib/division-data';
import { findTaskForViewer } from '@/lib/task-access';

type TaskHistoryPageProps = {
  params: Promise<{ id: string }>;
};

export default async function DivisionTaskHistoryPage({ params }: TaskHistoryPageProps) {
  const viewer = await requireDivisionViewer();
  const { id } = await params;
  const taskId = Number(id);
  if (!Number.isInteger(taskId) || taskId <= 0) notFound();

  const task = await findTaskForViewer(taskId, viewer);
  if (!task) notFound();

  const entries = await loadTaskHistoryEntries(taskId);

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Link href={`/division/tasks/${task.id}`} className="text-sm font-medium text-primary hover:underline">
        Back to task
      </Link>

      <h1 className="text-2xl font-semibold text-foreground">Task History: {task.name}</h1>

      <HistoryEntryForm taskId={task.id} />

      <section aria-labelledby="history-entries-heading" className="flex flex-col gap-3">
        <h2 id="history-entries-heading" className="text-lg font-semibold text-foreground">
          Entries
        </h2>
        {entries.length === 0 ? (
          <p className="text-muted-foreground">No history entries yet</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border rounded-xl bg-card shadow-sm">
            {entries.map((entry) => (
              <li key={entry.id} className="flex flex-col gap-2 p-4">
                <p className="whitespace-pre-line text-foreground">{entry.description}</p>
                <time dateTime={entry.changeDate} className="text-xs text-muted-foreground">
                  {new Date(entry.changeDate).toLocaleString('en-US', { timeZone: 'UTC' })}
                </time>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
