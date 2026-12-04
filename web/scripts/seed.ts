import { getDb } from '../src/db';
import { admins, divisions, statuses, tasks } from '../src/db/schema';
import { hashPassword } from '../src/lib/password';

// Fake development data only. Passwords come from the environment and are never printed.
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const divisionPassword = process.env.SEED_DIVISION_PASSWORD;
if (!adminPassword || !divisionPassword) {
  throw new Error('SEED_ADMIN_PASSWORD and SEED_DIVISION_PASSWORD must be set');
}

const db = getDb();

await db
  .insert(admins)
  .values({ username: 'demo-admin', passwordHash: await hashPassword(adminPassword) })
  .onConflictDoNothing();

const [division] = await db
  .insert(divisions)
  .values({
    name: 'Division de demonstration',
    responsable: 'demo-division',
    passwordHash: await hashPassword(divisionPassword),
  })
  .onConflictDoNothing()
  .returning();

if (division) {
  const [task] = await db
    .insert(tasks)
    .values({
      name: 'Tache de demonstration',
      description: 'Exemple de donnees de test',
      dueDate: '2026-12-31',
      divisionId: division.id,
    })
    .returning();
  await db.insert(statuses).values({ label: 'En cours', taskId: task.id });
}

console.log('Seed complete');
