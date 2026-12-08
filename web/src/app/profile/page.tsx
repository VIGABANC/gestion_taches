import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/session';

export default async function ProfilePage() {
  const viewer = await getViewer();
  if (!viewer) redirect('/');

  const roleTitle =
    viewer.role === 'admin'
      ? 'Administrateur generale'
      : `Responsable de division de id ${viewer.divisionId ?? '-'}`;

  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-2 p-6 text-center">
      <h1 className="text-2xl font-semibold text-foreground">Profil</h1>
      <p className="text-muted-foreground">{roleTitle}</p>
    </main>
  );
}
