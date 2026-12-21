import { expect, test } from '@playwright/test';

test('uses an ID from the users list to request a user', async ({
  request,
}) => {
  const listResponse = await request.get('/users');
  expect(listResponse.status()).toBe(200);
  const users: Array<{ id: number }> = await listResponse.json();
  expect(users.length).toBeGreaterThan(0);

  const detailResponse = await request.get(`/users/${users[0].id}`);
  expect(detailResponse.status()).toBe(200);
  expect((await detailResponse.json()).id).toBe(users[0].id);
});
