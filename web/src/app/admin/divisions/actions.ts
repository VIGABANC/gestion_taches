'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { getDb } from '@/db';
import { divisions } from '@/db/schema';
import { hashPassword } from '@/lib/password';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

export type DivisionFormState = { error?: string; saved?: boolean };

const divisionInput = z.object({
  id: z.coerce.number().int().positive().optional(),
  name: z.string().trim().min(1).max(255),
  responsable: z.string().trim().min(1).max(255),
  password: z.string().max(255),
});

async function isAdmin(): Promise<boolean> {
  const viewer = await getViewer();
  return viewer !== null && canManageAccounts(viewer);
}

export async function saveDivision(_previous: DivisionFormState, formData: FormData): Promise<DivisionFormState> {
  if (!(await isAdmin())) return { error: 'Forbidden' };

  const parsed = divisionInput.safeParse({
    id: formData.get('id') || undefined,
    name: formData.get('name'),
    responsable: formData.get('responsable'),
    password: formData.get('password') ?? '',
  });
  if (!parsed.success) return { error: 'Invalid division details' };

  const { id, name, responsable, password } = parsed.data;
  if (!id && password.length === 0) return { error: 'A password is required for a new division' };

  const db = getDb();
  try {
    if (id) {
      // A blank password on edit keeps the existing hash.
      const changes = password.length > 0
        ? { name, responsable, passwordHash: await hashPassword(password) }
        : { name, responsable };
      const updated = await db
        .update(divisions)
        .set(changes)
        .where(eq(divisions.id, id))
        .returning({ id: divisions.id });
      if (updated.length === 0) return { error: 'Division not found' };
    } else {
      await db.insert(divisions).values({
        name,
        responsable,
        passwordHash: await hashPassword(password),
      });
    }
  } catch (error) {
    console.error('Failed to save division:', error);
    return { error: 'Operation failed. The responsible person may already be assigned to another division.' };
  }

  revalidatePath('/admin');
  revalidatePath('/admin/divisions');
  return { saved: true };
}

export async function deleteDivision(formData: FormData): Promise<void> {
  if (!(await isAdmin())) throw new Error('Forbidden');

  const id = z.coerce.number().int().positive().parse(formData.get('id'));
  await getDb().delete(divisions).where(eq(divisions.id, id));

  revalidatePath('/admin');
  revalidatePath('/admin/divisions');
}
