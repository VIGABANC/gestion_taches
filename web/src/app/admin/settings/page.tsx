import { redirect } from 'next/navigation';
import { canManageAccounts } from '@/lib/permissions';
import { getViewer } from '@/lib/session';

export default async function AdminSettingsPage() {
  const viewer = await getViewer();
  if (!viewer || !canManageAccounts(viewer)) redirect('/');

  return (
    <main className="mx-auto w-full max-w-4xl p-6">
      <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
    </main>
  );
}
