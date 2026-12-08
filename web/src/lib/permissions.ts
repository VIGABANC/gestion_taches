import type { SessionRole } from '@/types/next-auth';

export type Viewer = {
  role: SessionRole;
  divisionId: number | null;
};

// Deny by default: a division lead without a division sees nothing.
export function canReadTask(viewer: Viewer, task: { divisionId: number }): boolean {
  if (viewer.role === 'admin') return true;
  return viewer.divisionId !== null && viewer.divisionId === task.divisionId;
}

export function canUpdateTask(viewer: Viewer, task: { divisionId: number }): boolean {
  return canReadTask(viewer, task);
}

export function canDeleteTask(viewer: Viewer): boolean {
  return viewer.role === 'admin';
}

// Divisions and admin accounts are managed only by admins.
export function canManageAccounts(viewer: Viewer): boolean {
  return viewer.role === 'admin';
}

export function canAssignTaskToDivision(viewer: Viewer, divisionId: number): boolean {
  if (viewer.role === 'admin') return true;
  return viewer.divisionId !== null && viewer.divisionId === divisionId;
}
