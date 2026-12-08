import { NextResponse } from 'next/server';
import { asc } from 'drizzle-orm';
import { z } from 'zod';
import { getDb } from '@/db';
import { divisions } from '@/db/schema';
import { hashPassword } from '@/lib/password';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

const createDivisionSchema = z.object({
  name: z.string().trim().min(1).max(255),
  responsable: z.string().trim().min(1).max(255),
  password: z.string().min(8).max(255),
});

// Password hashes are never selected or returned.
const publicColumns = {
  id: divisions.id,
  name: divisions.name,
  responsable: divisions.responsable,
};

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAccounts(viewer)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const rows = await getDb()
    .select(publicColumns)
    .from(divisions)
    .orderBy(asc(divisions.name));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!canManageAccounts(viewer)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  const parsed = createDivisionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  }
  const { name, responsable, password } = parsed.data;

  const [created] = await getDb()
    .insert(divisions)
    .values({ name, responsable, passwordHash: await hashPassword(password) })
    .returning(publicColumns);
  return NextResponse.json(created, { status: 201 });
}
