'use server';

import { put } from '@vercel/blob';
import { desc, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getDb } from '@/db';
import { documentPaths, historiques, statuses, tasks } from '@/db/schema';
import { buildDocumentPathname, contentTypeFor, validateDocumentFile } from '@/lib/documents';
import { canUpdateTask } from '@/lib/permissions';
import { getViewer } from '@/lib/session';
import { findTaskForViewer } from '@/lib/task-access';
import { isTaskStatus, type TaskStatus } from '@/lib/task-status';

export type TaskActionState = { error?: string; saved?: boolean };

const taskIdSchema = z.coerce.number().int().positive();

async function authorizeTask(taskId: number) {
  const viewer = await getViewer();
  if (!viewer) return null;
  const task = await findTaskForViewer(taskId, viewer);
  if (!task || !canUpdateTask(viewer, task)) return null;
  return task;
}

async function latestStatusLabel(taskId: number): Promise<string> {
  const [latest] = await getDb()
    .select({ label: statuses.label })
    .from(statuses)
    .where(eq(statuses.taskId, taskId))
    .orderBy(desc(statuses.dateChanged), desc(statuses.id))
    .limit(1);
  return latest?.label ?? 'En attente';
}

async function recordStatus(taskId: number, label: TaskStatus): Promise<void> {
  const db = getDb();
  await db.insert(statuses).values({ label, taskId });
  if (label === 'Terminé') {
    await db
      .update(tasks)
      .set({ finDate: new Date().toISOString().slice(0, 10), updatedAt: new Date() })
      .where(eq(tasks.id, taskId));
  }

  revalidatePath('/admin');
  revalidatePath('/division');
  revalidatePath('/division/tasks');
  revalidatePath(`/division/tasks/${taskId}`);
}

export async function startTask(_previous: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const parsedId = taskIdSchema.safeParse(formData.get('taskId'));
  if (!parsedId.success) return { error: 'Invalid task' };
  const taskId = parsedId.data;

  if (!(await authorizeTask(taskId))) return { error: 'Task not found' };
  if ((await latestStatusLabel(taskId)) !== 'En attente') {
    return { error: 'Only pending tasks can be started' };
  }

  await recordStatus(taskId, 'En Cours');
  return { saved: true };
}

export async function updateTaskStatus(_previous: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const parsedId = taskIdSchema.safeParse(formData.get('taskId'));
  if (!parsedId.success) return { error: 'Invalid task' };
  const taskId = parsedId.data;

  const status = formData.get('status');
  if (typeof status !== 'string' || !isTaskStatus(status)) return { error: 'Invalid status' };

  if (!(await authorizeTask(taskId))) return { error: 'Task not found' };

  await recordStatus(taskId, status);
  return { saved: true };
}

const historyDescriptionSchema = z.string().trim().min(1).max(5000);

export async function addHistoryEntry(_previous: TaskActionState, formData: FormData): Promise<TaskActionState> {
  const parsedId = taskIdSchema.safeParse(formData.get('taskId'));
  if (!parsedId.success) return { error: 'Invalid task' };
  const taskId = parsedId.data;

  const parsedDescription = historyDescriptionSchema.safeParse(formData.get('description'));
  if (!parsedDescription.success) return { error: 'Description is required (max 5000 characters)' };

  if (!(await authorizeTask(taskId))) return { error: 'Task not found' };

  const upload = formData.get('file');
  const attachedFile = upload instanceof File && upload.size > 0 ? upload : null;
  if (attachedFile) {
    const problem = validateDocumentFile(attachedFile);
    if (problem) return { error: problem };
  }

  const [entry] = await getDb()
    .insert(historiques)
    .values({ description: parsedDescription.data, taskId })
    .returning({ id: historiques.id });

  if (attachedFile) {
    await put(buildDocumentPathname(taskId, attachedFile.name), attachedFile, {
      access: 'private',
      addRandomSuffix: false,
      contentType: contentTypeFor(attachedFile.name),
    }).then(async (blob) => {
      await getDb().insert(documentPaths).values({ path: blob.pathname, taskId, histId: entry.id });
    });
  }

  revalidatePath(`/division/tasks/${taskId}/history`);
  return { saved: true };
}
