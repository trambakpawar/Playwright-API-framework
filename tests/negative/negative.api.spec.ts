import { expect, test } from '@playwright/test';
import testData from '../../test-data/testData.json';

test('returns not found for an unknown user ID', async ({ request }) => {
  const response = await request.get(`/users/${testData.invalidUserId}`);

  expect(response.status()).toBe(404);
});
