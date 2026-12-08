import { asc, desc } from 'drizzle-orm';
import { getDb } from '@/db';
import { divisions, statuses, tasks } from '@/db/schema';
import type { DashboardDivision, DashboardTask } from '@/lib/task-status';

export async function loadAdminDashboard(): Promise<{
  divisions: DashboardDivision[];
  tasks: DashboardTask[];
}> {
  const db = getDb();
  const [divisionRows, taskRows, statusRows] = await Promise.all([
    db
      .select({ id: divisions.id, name: divisions.name, responsable: divisions.responsable })
      .from(divisions)
      .orderBy(asc(divisions.name)),
    db.select().from(tasks).orderBy(asc(tasks.dueDate)),
    db
      .select({ taskId: statuses.taskId, label: statuses.label })
      .from(statuses)
      .orderBy(desc(statuses.dateChanged)),
  ]);

  // Statuses are ordered newest first, so the first entry seen for a task is its latest status.
  const latestStatusByTask = new Map<number, string>();
  for (const status of statusRows) {
    if (!latestStatusByTask.has(status.taskId)) latestStatusByTask.set(status.taskId, status.label);
  }

  return {
    divisions: divisionRows,
    tasks: taskRows.map((task) => ({
      id: task.id,
      name: task.name,
      description: task.description,
      dueDate: task.dueDate,
      divisionId: task.divisionId,
      latestStatus: latestStatusByTask.get(task.id) ?? 'En attente',
    })),
  };
}
