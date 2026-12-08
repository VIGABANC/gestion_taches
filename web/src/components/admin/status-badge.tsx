const BADGE_STYLES: Record<string, string> = {
  'En Cours': 'bg-primary/10 text-primary',
  'Terminé': 'bg-border text-foreground',
  'Annulé': 'bg-error/10 text-error',
  'En attente': 'bg-border text-muted-foreground',
};

export function StatusBadge({ status }: { status: string }) {
  const style = BADGE_STYLES[status] ?? BADGE_STYLES['En attente'];
  return (
    <span className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${style}`}>
      {status}
    </span>
  );
}
