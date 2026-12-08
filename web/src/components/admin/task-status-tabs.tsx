'use client';

import { useState } from 'react';
import { StatusBadge } from '@/components/admin/status-badge';
import { STATUS_ORDER, type DashboardDivision, type DashboardTask, type TaskStatus } from '@/lib/task-status';
import { formatDueDate, truncateText } from '@/lib/text';

type TaskStatusTabsProps = {
  tasks: DashboardTask[];
  divisions: DashboardDivision[];
};

const TASKS_SHOWN_PER_DATE = 5;

export function TaskStatusTabs({ tasks, divisions }: TaskStatusTabsProps) {
  const [activeStatus, setActiveStatus] = useState<TaskStatus>('En Cours');

  const divisionNameById = new Map(divisions.map((division) => [division.id, division.name]));
  const tasksOfActiveStatus = tasks.filter((task) => task.latestStatus === activeStatus);
  const tasksByDate = groupByDueDate(tasksOfActiveStatus);

  return (
    <section aria-labelledby="tasks-by-status-heading" className="flex flex-col gap-4">
      <h2 id="tasks-by-status-heading" className="text-lg font-semibold text-foreground">
        Tasks by Status
      </h2>

      <div role="tablist" className="flex flex-wrap gap-2">
        {STATUS_ORDER.map((status) => {
          const count = tasks.filter((task) => task.latestStatus === status).length;
          const isActive = status === activeStatus;
          return (
            <button
              key={status}
              type="button"
              role="tab"
              id={`tab-${status}`}
              aria-selected={isActive}
              aria-controls="tasks-by-status-panel"
              onClick={() => setActiveStatus(status)}
              className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-border bg-card text-foreground hover:bg-background'
              }`}
            >
              {status}
              <span className="tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      <div id="tasks-by-status-panel" role="tabpanel" aria-labelledby={`tab-${activeStatus}`} className="flex flex-col gap-6">
        {tasksOfActiveStatus.length === 0 ? (
          <p className="text-muted-foreground">No tasks with status &quot;{activeStatus}&quot;</p>
        ) : (
          tasksByDate.map(([dateLabel, dateTasks]) => (
            <div key={dateLabel} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-muted-foreground">{dateLabel}</h3>
              <ul className="flex flex-col divide-y divide-border rounded-xl bg-card shadow-sm">
                {dateTasks.slice(0, TASKS_SHOWN_PER_DATE).map((task) => (
                  <li key={task.id} className="flex items-center gap-4 p-4">
                    <div
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground"
                    >
                      {task.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <strong className="truncate text-foreground">{truncateText(task.name, 30)}</strong>
                      <p className="truncate text-sm text-muted-foreground">
                        {truncateText(task.description || 'No description', 50)}
                      </p>
                      <small className="text-xs text-muted-foreground">
                        {truncateText(divisionNameById.get(task.divisionId) ?? 'Unknown', 20)}
                      </small>
                    </div>
                    <StatusBadge status={task.latestStatus} />
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

function groupByDueDate(tasks: DashboardTask[]): [string, DashboardTask[]][] {
  const groups = new Map<string, DashboardTask[]>();
  for (const task of tasks) {
    const label = formatDueDate(task.dueDate);
    groups.set(label, [...(groups.get(label) ?? []), task]);
  }
  return [...groups.entries()];
}
