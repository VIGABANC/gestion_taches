import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/login-form';
import { getViewer } from '@/lib/session';

export default async function HomePage() {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === 'admin' ? '/admin' : '/division');

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <section className="w-full max-w-sm rounded-xl bg-card p-6 shadow-md">
        <h1 className="mb-6 text-center text-2xl font-semibold text-foreground">Connexion</h1>
        <LoginForm />
      </section>
    </main>
  );
}
