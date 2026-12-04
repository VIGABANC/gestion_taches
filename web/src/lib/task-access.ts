import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { tasks } from '@/db/schema';
import { canReadTask, type Viewer } from '@/lib/permissions';

// Returns null for both "missing" and "not allowed" so responses don't reveal other divisions' task IDs.
export async function findTaskForViewer(taskId: number, viewer: Viewer) {
  const [task] = await getDb().select().from(tasks).where(eq(tasks.id, taskId)).limit(1);
  if (!task || !canReadTask(viewer, task)) return null;
  return task;
}
