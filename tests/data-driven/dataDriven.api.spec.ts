import { expect, test } from '@playwright/test';
import users from '../../test-data/users.json';

for (const user of users) {
  test(`gets user ${user.id} (${user.username})`, async ({ request }) => {
    const response = await request.get(`/users/${user.id}`);

    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject(user);
  });
}
