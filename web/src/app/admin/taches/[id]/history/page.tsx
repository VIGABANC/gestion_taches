import { and, desc, eq, isNotNull } from 'drizzle-orm';
import { notFound, redirect } from 'next/navigation';
import { getDb } from '@/db';
import { documentPaths, historiques, tasks } from '@/db/schema';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

const PREVIEW_LENGTH = 30;

type AdminTaskHistoryPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminTaskHistoryPage({ params }: AdminTaskHistoryPageProps) {
  const viewer = await getViewer();
  if (!viewer || !canManageAccounts(viewer)) redirect('/');

  const taskId = Number((await params).id);
  if (!Number.isInteger(taskId) || taskId <= 0) notFound();

  const db = getDb();
  const [task] = await db.select({ name: tasks.name }).from(tasks).where(eq(tasks.id, taskId)).limit(1);
  if (!task) notFound();

  const entries = await db
    .select({ id: historiques.id, description: historiques.description, changeDate: historiques.changeDate })
    .from(historiques)
    .where(eq(historiques.taskId, taskId))
    .orderBy(desc(historiques.changeDate));

  const attachments = await db
    .select({ id: documentPaths.id, histId: documentPaths.histId, path: documentPaths.path })
    .from(documentPaths)
    .where(and(eq(documentPaths.taskId, taskId), isNotNull(documentPaths.histId)));

  const attachmentsByEntry = new Map<number, { id: number; path: string }[]>();
  for (const attachment of attachments) {
    if (attachment.histId === null) continue;
    const list = attachmentsByEntry.get(attachment.histId) ?? [];
    list.push({ id: attachment.id, path: attachment.path });
    attachmentsByEntry.set(attachment.histId, list);
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <header>
        <p className="text-sm text-muted-foreground">Historique</p>
        <h1 className="text-2xl font-semibold text-foreground">{task.name}</h1>
      </header>

      {entries.length === 0 ? (
        <p className="text-muted-foreground">Aucun historique pour cette tâche.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {entries.map((entry) => (
            <li key={entry.id} className="rounded-xl bg-card shadow-sm">
              <details className="group">
                <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2 rounded-xl p-4 text-foreground">
                  <span className="font-medium">
                    {entry.description.slice(0, PREVIEW_LENGTH)}...
                  </span>
                  <time dateTime={entry.changeDate.toISOString()} className="text-sm text-muted-foreground">
                    {entry.changeDate.toLocaleString('fr-FR')}
                  </time>
                </summary>
                <div className="flex flex-col gap-4 border-t border-border p-4">
                  <section>
                    <h2 className="text-sm font-semibold text-foreground">Full Description:</h2>
                    <p className="mt-1 whitespace-pre-wrap text-foreground">{entry.description}</p>
                  </section>
                  <section>
                    <h2 className="text-sm font-semibold text-foreground">Attached Document:</h2>
                    <ul className="mt-1 flex flex-col gap-1">
                      {(attachmentsByEntry.get(entry.id) ?? []).map((attachment) => (
                        <li key={attachment.id}>
                          <a
                            href={`/api/documents/${attachment.id}`}
                            className="text-primary underline-offset-4 hover:underline"
                          >
                            View Document
                          </a>
                        </li>
                      ))}
                      {!attachmentsByEntry.has(entry.id) && (
                        <li className="text-muted-foreground">Aucun document</li>
                      )}
                    </ul>
                  </section>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
