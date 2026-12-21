import { expect, test } from '../fixtures/apiTest';
import { UsersApi } from '../../utils/usersApi';

test('uses an ID from the users list to request a user', async ({ api }) => {
  const usersApi = new UsersApi(api);
  const users = await usersApi.list();
  expect(users.length).toBeGreaterThan(0);

  const user = await usersApi.getById(users[0].id);
  expect(user.id).toBe(users[0].id);
});
