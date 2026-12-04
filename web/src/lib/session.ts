import { auth } from '@/auth';
import type { Viewer } from '@/lib/permissions';

export async function getViewer(): Promise<Viewer | null> {
  const session = await auth();
  if (!session?.user) return null;
  return { role: session.user.role, divisionId: session.user.divisionId };
}
