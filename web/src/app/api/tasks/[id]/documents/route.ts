import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { asc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { documentPaths } from '@/db/schema';
import { buildDocumentPathname, contentTypeFor, documentName, validateDocumentFile } from '@/lib/documents';
import { canUpdateTask } from '@/lib/permissions';
import { getViewer } from '@/lib/session';
import { findTaskForViewer } from '@/lib/task-access';

type RouteContext = { params: Promise<{ id: string }> };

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
    .select({ id: documentPaths.id, path: documentPaths.path })
    .from(documentPaths)
    .where(eq(documentPaths.taskId, task.id))
    .orderBy(asc(documentPaths.id));
  return NextResponse.json(rows.map((row) => ({ id: row.id, name: documentName(row.path) })));
}

export async function POST(request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const taskId = parseTaskId((await params).id);
  const task = taskId === null ? null : await findTaskForViewer(taskId, viewer);
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!canUpdateTask(viewer, task)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'A file is required' }, { status: 422 });
  }
  const problem = validateDocumentFile(file);
  if (problem) return NextResponse.json({ error: problem }, { status: 422 });

  const pathname = buildDocumentPathname(task.id, file.name);
  await put(pathname, file, {
    access: 'private',
    addRandomSuffix: false,
    contentType: contentTypeFor(file.name),
  });

  const [created] = await getDb()
    .insert(documentPaths)
    .values({ path: pathname, taskId: task.id })
    .returning({ id: documentPaths.id, path: documentPaths.path });
  return NextResponse.json({ id: created.id, name: documentName(created.path) }, { status: 201 });
}
