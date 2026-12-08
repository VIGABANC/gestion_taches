import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/session';

export default async function DivisionPage() {
  const viewer = await getViewer();
  if (viewer?.role !== 'division_responsable') redirect('/');

  return (
    <main className="p-6">
      <h1 className="text-2xl font-semibold text-foreground">Tableau de bord division</h1>
      <p className="mt-2 text-muted-foreground">{'Écran en cours de portage.'}</p>
    </main>
  );
}
