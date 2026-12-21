import { expect, test } from '@playwright/test';
import { getJson, postJson } from '../../utils/apiUtils';

interface User {
  id: number;
  name: string;
  username: string;
  email: string;
}

test.describe('Users API', () => {
  test('gets a user by ID', async ({ request }) => {
    const user = await getJson<User>(request, '/users/1');

    expect(user.id).toBe(1);
    expect(user.email).toBe('Sincere@april.biz');
  });

  test('creates a user', async ({ request }) => {
    const user = await postJson<User>(
      request,
      '/users',
      { name: 'Test User', username: 'testuser', email: 'test@example.com' },
      201,
    );

    expect(user.name).toBe('Test User');
    expect(user.id).toBeTruthy();
  });
});
