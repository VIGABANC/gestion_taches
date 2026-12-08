import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { divisions } from '@/db/schema';
import { hashPassword } from '@/lib/password';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

type RouteContext = { params: Promise<{ id: string }> };

const updateDivisionSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    responsable: z.string().trim().min(1).max(255),
    password: z.string().min(8).max(255),
  })
  .partial();

const publicColumns = {
  id: divisions.id,
  name: divisions.name,
  responsable: divisions.responsable,
};

function parseId(raw: string): number | null {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAccounts(viewer)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const id = parseId((await params).id);
  if (id === null) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const parsed = updateDivisionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }
  const { password, ...fields } = parsed.data;
  const values = password === undefined ? fields : { ...fields, passwordHash: await hashPassword(password) };
  if (Object.keys(values).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 422 });
  }

  const [updated] = await getDb()
    .update(divisions)
    .set(values)
    .where(eq(divisions.id, id))
    .returning(publicColumns);
  if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(updated);
}

// Deleting a division cascades to its tasks, statuses, history, and document records.
export async function DELETE(_request: Request, { params }: RouteContext) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAccounts(viewer)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const id = parseId((await params).id);
  if (id === null) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  await getDb().delete(divisions).where(eq(divisions.id, id));
  return new NextResponse(null, { status: 204 });
}
