'use client';

import { useMemo, useState } from 'react';
import { StatusBadge } from '@/components/admin/status-badge';
import { StartTaskButton } from '@/components/division/start-task-button';
import type { DivisionTask } from '@/lib/division-data';
import { formatDueDate, truncateText } from '@/lib/text';

type DivisionTaskListProps = {
  tasks: DivisionTask[];
};

type SortOrder = 'newest' | 'oldest';

const inputClassName =
  'rounded-md border border-border bg-card px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30';

export function DivisionTaskList({ tasks }: DivisionTaskListProps) {
  const [query, setQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const visibleTasks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return tasks
      .filter((task) => task.name.toLowerCase().includes(normalizedQuery))
      .sort((a, b) =>
        sortOrder === 'newest' ? b.dueDate.localeCompare(a.dueDate) : a.dueDate.localeCompare(b.dueDate),
      );
  }, [tasks, query, sortOrder]);

  return (
    <section aria-label="Pending tasks" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex flex-1 flex-col gap-1 text-sm font-medium text-foreground">
          <span className="sr-only">Search tasks</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks..."
            className={`${inputClassName} min-w-48`}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-foreground">
          <span className="sr-only">Sort order</span>
          <select
            value={sortOrder}
            onChange={(event) => setSortOrder(event.target.value as SortOrder)}
            className={inputClassName}
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </label>
      </div>

      {visibleTasks.length === 0 ? (
        <p className="text-muted-foreground">No pending tasks found</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {visibleTasks.map((task) => (
            <li key={task.id} className="flex flex-col gap-3 rounded-xl bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold text-foreground">{truncateText(task.name, 40)}</h2>
                <StatusBadge status={task.latestStatus} />
              </div>
              <p className="line-clamp-3 text-sm text-muted-foreground">{task.description || 'No description'}</p>
              <p className="text-xs text-muted-foreground">Due: {formatDueDate(task.dueDate)}</p>
              <div className="mt-auto">
                <StartTaskButton taskId={task.id} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
