'use client';

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { MonthBar, StatusSlice } from '@/lib/statistics';
import type { TaskStatus } from '@/lib/task-status';

// Chart fills are SVG attributes, which cannot read CSS variables, so these match the theme tokens in globals.css.
const PRIMARY = '#4a6bff';
const BORDER = '#e2e8f0';
const STATUS_COLORS: Record<TaskStatus, string> = {
  'En Cours': PRIMARY,
  Terminé: '#16a34a',
  Annulé: '#ef4444',
  'En attente': '#64748b',
};

type StatisticsChartsProps = {
  monthlyTasks: MonthBar[];
  statusDistribution: StatusSlice[];
};

export function StatisticsCharts({ monthlyTasks, statusDistribution }: StatisticsChartsProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <section aria-labelledby="monthly-tasks-title" className="rounded-xl bg-card p-6 shadow-sm lg:col-span-2">
        <h2 id="monthly-tasks-title" className="mb-4 text-lg font-semibold text-foreground">
          Monthly Task Distribution
        </h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyTasks}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={BORDER} />
              <XAxis dataKey="label" tickLine={false} />
              <YAxis allowDecimals={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="count" name="Tâches" fill={PRIMARY} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section aria-labelledby="status-distribution-title" className="rounded-xl bg-card p-6 shadow-sm">
        <h2 id="status-distribution-title" className="mb-4 text-lg font-semibold text-foreground">
          Distribution des statuts
        </h2>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={statusDistribution} dataKey="count" nameKey="status" innerRadius={50} outerRadius={80}>
                {statusDistribution.map((slice) => (
                  <Cell key={slice.status} fill={STATUS_COLORS[slice.status]} stroke="#ffffff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <ul className="mt-4 flex flex-col gap-2 text-sm text-foreground">
          {statusDistribution.map((slice) => (
            <li key={slice.status} className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-3 rounded-full"
                style={{ backgroundColor: STATUS_COLORS[slice.status] }}
              />
              <span>{slice.status}</span>
              <span className="ml-auto text-muted-foreground">
                {slice.count} ({Math.round(slice.percentage)}%)
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
