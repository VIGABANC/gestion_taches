import { asc, desc, eq, sql } from 'drizzle-orm';
import { redirect } from 'next/navigation';
import { getDb } from '@/db';
import { divisions, documentPaths, historiques, statuses, tasks } from '@/db/schema';
import type { Viewer } from '@/lib/permissions';
import { getViewer } from '@/lib/session';
import type { DashboardTask } from '@/lib/task-status';

const RECENT_ACTIVITY_LIMIT = 10;
const RECENT_DOCUMENTS_LIMIT = 10;

export type DivisionViewer = Viewer & { divisionId: number };

export type DivisionTask = DashboardTask & {
  finDate: string | null;
  documentCount: number;
};

export type ActivityEntry = {
  id: number;
  taskId: number;
  taskName: string;
  label: string;
  dateChanged: string;
};

export type StatusEntry = {
  id: number;
  label: string;
  dateChanged: string;
};

export async function requireDivisionViewer(): Promise<DivisionViewer> {
  const viewer = await getViewer();
  if (viewer?.role !== 'division_responsable' || viewer.divisionId === null) redirect('/');
  return { role: viewer.role, divisionId: viewer.divisionId };
}

export async function loadDivisionOverview(divisionId: number) {
  const db = getDb();
  const [divisionRows, taskRows, statusRows, documentRows] = await Promise.all([
    db
      .select({ name: divisions.name, responsable: divisions.responsable })
      .from(divisions)
      .where(eq(divisions.id, divisionId))
      .limit(1),
    db.select().from(tasks).where(eq(tasks.divisionId, divisionId)).orderBy(asc(tasks.dueDate)),
    db
      .select({
        id: statuses.id,
        taskId: statuses.taskId,
        label: statuses.label,
        dateChanged: statuses.dateChanged,
      })
      .from(statuses)
      .innerJoin(tasks, eq(statuses.taskId, tasks.id))
      .where(eq(tasks.divisionId, divisionId))
      .orderBy(desc(statuses.dateChanged), desc(statuses.id)),
    db
      .select({ taskId: documentPaths.taskId, total: sql<number>`count(*)::int` })
      .from(documentPaths)
      .innerJoin(tasks, eq(documentPaths.taskId, tasks.id))
      .where(eq(tasks.divisionId, divisionId))
      .groupBy(documentPaths.taskId),
  ]);

  // Statuses are ordered newest first, so the first entry seen for a task is its latest status.
  const latestStatusByTask = new Map<number, string>();
  for (const status of statusRows) {
    if (!latestStatusByTask.has(status.taskId)) latestStatusByTask.set(status.taskId, status.label);
  }
  const documentCountByTask = new Map(documentRows.map((row) => [row.taskId, row.total]));
  const taskNameById = new Map(taskRows.map((task) => [task.id, task.name]));

  const divisionTasks: DivisionTask[] = taskRows.map((task) => ({
    id: task.id,
    name: task.name,
    description: task.description,
    dueDate: task.dueDate,
    divisionId: task.divisionId,
    latestStatus: latestStatusByTask.get(task.id) ?? 'En attente',
    finDate: task.finDate,
    documentCount: documentCountByTask.get(task.id) ?? 0,
  }));

  const recentActivity: ActivityEntry[] = statusRows.slice(0, RECENT_ACTIVITY_LIMIT).map((status) => ({
    id: status.id,
    taskId: status.taskId,
    taskName: taskNameById.get(status.taskId) ?? 'Unknown Task',
    label: status.label,
    dateChanged: status.dateChanged.toISOString(),
  }));

  return {
    division: divisionRows[0] ?? null,
    tasks: divisionTasks,
    recentActivity,
  };
}

export type HistoryEntry = {
  id: number;
  description: string;
  changeDate: string;
};

export async function loadTaskHistoryEntries(taskId: number): Promise<HistoryEntry[]> {
  const rows = await getDb()
    .select({
      id: historiques.id,
      description: historiques.description,
      changeDate: historiques.changeDate,
    })
    .from(historiques)
    .where(eq(historiques.taskId, taskId))
    .orderBy(desc(historiques.changeDate), desc(historiques.id));

  return rows.map((row) => ({
    id: row.id,
    description: row.description,
    changeDate: row.changeDate.toISOString(),
  }));
}

export type RecentDocument = {
  id: number;
  taskName: string;
  path: string;
};

export async function loadRecentDocuments(divisionId: number): Promise<RecentDocument[]> {
  return getDb()
    .select({
      id: documentPaths.id,
      taskName: tasks.name,
      path: documentPaths.path,
    })
    .from(documentPaths)
    .innerJoin(tasks, eq(documentPaths.taskId, tasks.id))
    .where(eq(tasks.divisionId, divisionId))
    .orderBy(desc(documentPaths.id))
    .limit(RECENT_DOCUMENTS_LIMIT);
}

export async function loadTaskStatusHistory(taskId: number): Promise<StatusEntry[]> {
  const rows = await getDb()
    .select({ id: statuses.id, label: statuses.label, dateChanged: statuses.dateChanged })
    .from(statuses)
    .where(eq(statuses.taskId, taskId))
    .orderBy(desc(statuses.dateChanged), desc(statuses.id));

  return rows.map((row) => ({
    id: row.id,
    label: row.label,
    dateChanged: row.dateChanged.toISOString(),
  }));
}
