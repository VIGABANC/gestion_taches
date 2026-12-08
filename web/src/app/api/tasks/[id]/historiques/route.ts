import { NextResponse } from 'next/server';
import { asc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { historiques } from '@/db/schema';
import { canUpdateTask } from '@/lib/permissions';
import { findTaskForViewer } from '@/lib/task-access';
import { getViewer } from '@/lib/session';

type RouteContext = { params: Promise<{ id: string }> };

const createHistoriqueSchema = z.object({
  description: z.string().trim().min(1).max(5000),
});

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

  const rows = await getDb()
    .select()
    .from(historiques)
    .where(eq(historiques.taskId, task.id))
    .orderBy(asc(historiques.changeDate));
  return NextResponse.json(rows);
}

export async function POST(request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const taskId = parseTaskId((await params).id);
  const task = taskId === null ? null : await findTaskForViewer(taskId, viewer);
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!canUpdateTask(viewer, task)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const parsed = createHistoriqueSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }

  const [created] = await getDb()
    .insert(historiques)
    .values({ description: parsed.data.description, taskId: task.id })
    .returning();
  return NextResponse.json(created, { status: 201 });
}
