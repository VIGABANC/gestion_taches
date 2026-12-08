import { StatusBadge } from '@/components/admin/status-badge';
import type { DashboardDivision, DashboardTask } from '@/lib/task-status';
import { truncateText } from '@/lib/text';

const TASKS_SHOWN_PER_DIVISION = 3;

type DivisionCardsProps = {
  divisions: DashboardDivision[];
  tasks: DashboardTask[];
};

export function DivisionCards({ divisions, tasks }: DivisionCardsProps) {
  const divisionsWithTasks = divisions.filter((division) =>
    tasks.some((task) => task.divisionId === division.id),
  );

  return (
    <section aria-labelledby="divisions-heading" className="flex flex-col gap-4">
      <h2 id="divisions-heading" className="sr-only">
        Divisions
      </h2>
      <ul className="flex snap-x gap-4 overflow-x-auto pb-2">
        {divisionsWithTasks.map((division) => {
          const divisionTasks = tasks
            .filter((task) => task.divisionId === division.id)
            .slice(0, TASKS_SHOWN_PER_DIVISION);
          return (
            <li key={division.id} className="w-72 shrink-0 snap-start rounded-xl bg-card p-4 shadow-sm">
              <h3 className="font-semibold text-foreground">{truncateText(division.name, 20)}</h3>
              <p className="text-sm text-muted-foreground">{truncateText(division.responsable, 50)}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {divisionTasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="truncate text-foreground">{truncateText(task.name, 25)}</span>
                    <StatusBadge status={task.latestStatus} />
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
