import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Gestion des tâches',
  description: 'Suivi des tâches par division',
};

export const viewport: Viewport = {
  themeColor: '#4a6bff',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className="bg-background">
      <body className="min-h-screen bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
