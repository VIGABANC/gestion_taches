import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

type Database = ReturnType<typeof drizzle<typeof schema>>;

let database: Database | undefined;

// Resolved lazily so `next build` can import route modules without DATABASE_URL being set.
export function getDb(): Database {
  if (!database) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('DATABASE_URL is not set');
    // Serverless functions run many instances in parallel, so each keeps a single connection.
    database = drizzle(postgres(url, { max: 1, prepare: false }), { schema });
  }
  return database;
}
