import { isTaskStatus, STATUS_ORDER, type DashboardTask, type TaskStatus } from '@/lib/task-status';

export type StatusSlice = { status: TaskStatus; count: number; percentage: number };
export type MonthBar = { label: string; count: number };

export type AdminStatistics = {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  divisionCount: number;
  monthlyTasks: MonthBar[];
  statusDistribution: StatusSlice[];
  recentTasks: DashboardTask[];
};

const MONTH_LABELS = Array.from({ length: 12 }, (_, index) =>
  new Date(2000, index, 1).toLocaleString('fr-FR', { month: 'short' }),
);

// Tasks are counted by the month of their due date, as the Laravel statistics page did.
export function computeAdminStatistics(tasks: DashboardTask[], divisionCount: number): AdminStatistics {
  const statusCounts = new Map<TaskStatus, number>(STATUS_ORDER.map((status) => [status, 0]));
  const monthCounts = new Array<number>(12).fill(0);

  for (const task of tasks) {
    if (isTaskStatus(task.latestStatus)) {
      statusCounts.set(task.latestStatus, (statusCounts.get(task.latestStatus) ?? 0) + 1);
    }
    const month = Number(task.dueDate.slice(5, 7));
    if (month >= 1 && month <= 12) monthCounts[month - 1] += 1;
  }

  const totalTasks = tasks.length;
  return {
    totalTasks,
    completedTasks: statusCounts.get('Terminé') ?? 0,
    activeTasks: statusCounts.get('En Cours') ?? 0,
    divisionCount,
    monthlyTasks: monthCounts.map((count, index) => ({ label: MONTH_LABELS[index], count })),
    statusDistribution: STATUS_ORDER.map((status) => {
      const count = statusCounts.get(status) ?? 0;
      return { status, count, percentage: totalTasks === 0 ? 0 : (count / totalTasks) * 100 };
    }),
    recentTasks: [...tasks].sort((a, b) => b.dueDate.localeCompare(a.dueDate)).slice(0, 5),
  };
}
