import { Pool, type QueryResult, type QueryResultRow } from 'pg';
import { environment } from '../config/environment';

let pool: Pool | undefined;

function getPool(): Pool {
  if (!environment.databaseUrl) {
    throw new Error('DATABASE_URL must be set to run database tests');
  }

  pool ??= new Pool({ connectionString: environment.databaseUrl });
  return pool;
}

export function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, values);
}

export async function closeDatabase(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = undefined;
  }
}
