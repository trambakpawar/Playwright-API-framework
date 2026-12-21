import { expect, test } from '../fixtures/apiTest';
import users from '../../test-data/users.json';
import { UsersApi } from '../../utils/usersApi';

for (const user of users) {
  test(`gets user ${user.id} (${user.username})`, async ({ api }) => {
    const response = await new UsersApi(api).getById(user.id);

    expect(response).toMatchObject(user);
  });
}
