import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { tasks } from '@/db/schema';
import { canAssignTaskToDivision, canDeleteTask, canUpdateTask } from '@/lib/permissions';
import { findTaskForViewer } from '@/lib/task-access';
import { getViewer } from '@/lib/session';

type RouteContext = { params: Promise<{ id: string }> };

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const updateTaskSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    description: z.string().trim().max(255).nullable(),
    dueDate: isoDate,
    finDate: isoDate.nullable(),
    divisionId: z.number().int().positive(),
  })
  .partial();

function parseTaskId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const taskId = parseTaskId((await params).id);
  const task = taskId === null ? null : await findTaskForViewer(taskId, viewer);
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(task);
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const taskId = parseTaskId((await params).id);
  const existing = taskId === null ? null : await findTaskForViewer(taskId, viewer);
  if (!existing || taskId === null) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!canUpdateTask(viewer, existing)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const parsed = updateTaskSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }
  const input = parsed.data;
  if (input.divisionId !== undefined && !canAssignTaskToDivision(viewer, input.divisionId)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const [updated] = await getDb()
    .update(tasks)
    .set({ ...input, updatedAt: new Date() })
    .where(eq(tasks.id, taskId))
    .returning();
  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canDeleteTask(viewer)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const taskId = parseTaskId((await params).id);
  if (taskId === null) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await getDb().delete(tasks).where(eq(tasks.id, taskId));
  return new NextResponse(null, { status: 204 });
}
