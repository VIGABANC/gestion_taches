'use server';

import { put } from '@vercel/blob';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getDb } from '@/db';
import { documentPaths, statuses, tasks } from '@/db/schema';
import { buildDocumentPathname, contentTypeFor, validateDocumentFile } from '@/lib/documents';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

export type CreateTaskState = { error?: string };

const INITIAL_STATUS_LABEL = 'En attente';
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Dates must be YYYY-MM-DD');

const createTaskInput = z.object({
  title: z.string().trim().min(1).max(255),
  description: z.string().trim().min(1).max(255),
  startDate: isoDate,
  endDate: isoDate,
  divisionId: z.coerce.number().int().positive(),
});

export async function createDivisionTask(_previous: CreateTaskState, formData: FormData): Promise<CreateTaskState> {
  const viewer = await getViewer();
  if (!viewer || !canManageAccounts(viewer)) return { error: 'Forbidden' };

  const parsed = createTaskInput.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
    divisionId: formData.get('divisionId'),
  });
  if (!parsed.success) return { error: 'Invalid task details' };

  const { title, description, startDate, endDate, divisionId } = parsed.data;
  if (endDate < startDate) return { error: 'End date must be on or after the start date' };

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) return { error: 'A document is required' };
  const fileProblem = validateDocumentFile(file);
  if (fileProblem) return { error: fileProblem };

  const db = getDb();
  let taskId: number;
  try {
    taskId = await db.transaction(async (tx) => {
      const [task] = await tx
        .insert(tasks)
        .values({ name: title, description, dueDate: startDate, finDate: endDate, divisionId })
        .returning({ id: tasks.id });
      await tx.insert(statuses).values({ label: INITIAL_STATUS_LABEL, taskId: task.id });
      return task.id;
    });
  } catch (error) {
    console.error('Failed to create task:', error);
    return { error: 'Task could not be saved. Check that the division exists.' };
  }

  try {
    const pathname = buildDocumentPathname(taskId, file.name);
    await put(pathname, file, {
      access: 'private',
      addRandomSuffix: false,
      contentType: contentTypeFor(file.name),
    });
    await db.insert(documentPaths).values({ path: pathname, taskId });
  } catch (error) {
    console.error('Failed to store task document:', error);
    await db.delete(tasks).where(eq(tasks.id, taskId));
    return { error: 'Task could not be saved. Try again.' };
  }

  revalidatePath('/admin');
  redirect('/admin');
}
