export const STATUS_ORDER = ['En Cours', 'Terminé', 'Annulé', 'En attente'] as const;

export type TaskStatus = (typeof STATUS_ORDER)[number];

export type DashboardTask = {
  id: number;
  name: string;
  description: string | null;
  dueDate: string;
  divisionId: number;
  latestStatus: string;
};

export type DashboardDivision = {
  id: number;
  name: string;
  responsable: string;
};

export function isTaskStatus(value: string): value is TaskStatus {
  return (STATUS_ORDER as readonly string[]).includes(value);
}
