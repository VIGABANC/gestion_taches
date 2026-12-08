import { NextResponse } from 'next/server';
import { get } from '@vercel/blob';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { documentPaths } from '@/db/schema';
import { contentTypeFor, documentName } from '@/lib/documents';
import { getViewer } from '@/lib/session';
import { findTaskForViewer } from '@/lib/task-access';

type RouteContext = { params: Promise<{ id: string }> };

// Files live in a private Blob store, so they are only streamed after the task access check passes.
export async function GET(_request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const documentId = Number((await params).id);
  if (!Number.isInteger(documentId) || documentId <= 0) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const [document] = await getDb()
    .select()
    .from(documentPaths)
    .where(eq(documentPaths.id, documentId))
    .limit(1);
  if (!document) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const task = await findTaskForViewer(document.taskId, viewer);
  if (!task) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const blob = await get(document.path, { access: 'private' });
  if (!blob || blob.statusCode !== 200) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const name = documentName(document.path);
  return new NextResponse(blob.stream, {
    headers: {
      'Content-Type': contentTypeFor(name),
      'Content-Disposition': `attachment; filename="${name}"`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
