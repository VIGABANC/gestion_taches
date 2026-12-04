import { date, integer, pgTable, serial, text, timestamp, varchar } from 'drizzle-orm/pg-core';

// Table and column names mirror the Laravel schema so the one-off data import is a straight copy.
// Inferred from the Laravel models and controllers; see the assumptions list in the PR.

export const divisions = pgTable('division', {
  id: serial('division_id').primaryKey(),
  name: varchar('division_nom', { length: 255 }).notNull(),
  responsable: varchar('division_responsable', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password', { length: 255 }).notNull(),
});

export const admins = pgTable('admin', {
  id: serial('Admin_id').primaryKey(),
  username: varchar('username', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password', { length: 255 }).notNull(),
});

export const tasks = pgTable('task', {
  id: serial('task_id').primaryKey(),
  name: varchar('task_name', { length: 255 }).notNull(),
  description: varchar('description', { length: 255 }),
  dueDate: date('due_date').notNull(),
  finDate: date('fin_date'),
  divisionId: integer('division_id')
    .notNull()
    .references(() => divisions.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const statuses = pgTable('status', {
  id: serial('state_id').primaryKey(),
  label: varchar('statut', { length: 255 }).notNull(),
  dateChanged: timestamp('date_changed').defaultNow().notNull(),
  taskId: integer('task_id')
    .notNull()
    .references(() => tasks.id, { onDelete: 'cascade' }),
});

export const historiques = pgTable('historique', {
  id: serial('hist_id').primaryKey(),
  description: text('description').notNull(),
  changeDate: timestamp('change_date').defaultNow().notNull(),
  docPath: varchar('dochistorique_path', { length: 255 }),
  taskId: integer('task_id')
    .notNull()
    .references(() => tasks.id, { onDelete: 'cascade' }),
});

export const documentPaths = pgTable('documentpath', {
  id: serial('document_id').primaryKey(),
  path: varchar('document_path', { length: 255 }).notNull(),
  taskId: integer('task_id')
    .notNull()
    .references(() => tasks.id, { onDelete: 'cascade' }),
  histId: integer('hist_id').references(() => historiques.id, { onDelete: 'set null' }),
});
