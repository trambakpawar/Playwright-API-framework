import { expect, test } from '@playwright/test';
import { getAuthCredentials, login } from '../../utils/authUtils';
import testData from '../../test-data/testData.json';

test('logs in and receives an access token', async ({ request }) => {
  const credentials = getAuthCredentials(testData.login);
  const token = await login(request, credentials.username, credentials.password);

  expect(token.length).toBeGreaterThan(0);
});
