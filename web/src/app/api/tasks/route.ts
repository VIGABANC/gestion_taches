import { NextResponse } from 'next/server';
import { desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { tasks } from '@/db/schema';
import { canAssignTaskToDivision, type Viewer } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const createTaskSchema = z.object({
  name: z.string().trim().min(1).max(255),
  description: z.string().trim().max(255).nullish(),
  dueDate: isoDate,
  finDate: isoDate.nullish(),
  divisionId: z.number().int().positive(),
});

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}

function forbidden() {
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
}

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return unauthorized();
  if (viewer.role !== 'admin' && viewer.divisionId === null) return forbidden();

  const db = getDb();
  const query = db.select().from(tasks).orderBy(desc(tasks.id));
  const rows =
    viewer.role === 'admin'
      ? await query
      : await query.where(eq(tasks.divisionId, viewer.divisionId as number));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const viewer: Viewer | null = await getViewer();
  if (!viewer) return unauthorized();

  const parsed = createTaskSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }
  const input = parsed.data;
  if (!canAssignTaskToDivision(viewer, input.divisionId)) return forbidden();

  const [created] = await getDb()
    .insert(tasks)
    .values({
      name: input.name,
      description: input.description ?? null,
      dueDate: input.dueDate,
      finDate: input.finDate ?? null,
      divisionId: input.divisionId,
    })
    .returning();
  return NextResponse.json(created, { status: 201 });
}
