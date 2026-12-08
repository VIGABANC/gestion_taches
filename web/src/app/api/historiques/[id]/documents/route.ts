import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { documentPaths, historiques } from '@/db/schema';
import { buildDocumentPathname, contentTypeFor, documentName, validateDocumentFile } from '@/lib/documents';
import { canUpdateTask } from '@/lib/permissions';
import { getViewer } from '@/lib/session';
import { findTaskForViewer } from '@/lib/task-access';

type RouteContext = { params: Promise<{ id: string }> };

function parseHistoriqueId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function POST(request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const historiqueId = parseHistoriqueId((await params).id);
  if (historiqueId === null) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const [entry] = await getDb()
    .select({ id: historiques.id, taskId: historiques.taskId })
    .from(historiques)
    .where(eq(historiques.id, historiqueId))
    .limit(1);
  const task = entry?.taskId ? await findTaskForViewer(entry.taskId, viewer) : null;
  if (!entry || !task) return NextResponse.json({ error: 'Not found' }, { status: 404 });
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
    .values({ path: pathname, taskId: task.id, histId: entry.id })
    .returning({ id: documentPaths.id, path: documentPaths.path });
  return NextResponse.json({ id: created.id, name: documentName(created.path) }, { status: 201 });
}
