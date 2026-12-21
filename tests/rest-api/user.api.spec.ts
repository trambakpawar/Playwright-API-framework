import { expect, test } from '../fixtures/apiTest';
import { createUser } from '../../utils/userFactory';
import { UsersApi } from '../../utils/usersApi';

test.describe('Users API', () => {
  test('gets a user by ID', async ({ api }) => {
    const user = await new UsersApi(api).getById(1);

    expect(user.id).toBe(1);
    expect(user.email).toBe('Sincere@april.biz');
  });

  test('creates a user', async ({ api }) => {
    const user = await new UsersApi(api).create(createUser());

    expect(user.name).toBe('API Test User');
    expect(user.id).toBeTruthy();
  });
});
