import { expect, test } from '@playwright/test';
import { environment } from '../../config/environment';
import { closeDatabase, query } from '../../utils/dbUtils';

test.skip(!environment.databaseUrl, 'Set DATABASE_URL to run database checks');

test('connects to the database and executes a simple query', async () => {
  try {
    const result = await query<{ value: number }>('SELECT 1 AS value');
    expect(result.rows[0]?.value).toBe(1);
  } finally {
    await closeDatabase();
  }
});
