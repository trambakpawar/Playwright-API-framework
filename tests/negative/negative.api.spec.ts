import { expect, test } from '../fixtures/apiTest';
import testData from '../../test-data/testData.json';

test('returns not found for an unknown user ID', async ({ api }) => {
  const response = await api.get(`/users/${testData.invalidUserId}`);

  expect(response.status()).toBe(404);
});
