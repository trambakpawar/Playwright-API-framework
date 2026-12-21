import { expect, test } from '../fixtures/apiTest';
import { getAuthCredentials, login } from '../../utils/authUtils';
import testData from '../../test-data/testData.json';

test('logs in and receives an access token', async ({ api }) => {
  const credentials = getAuthCredentials(testData.login);
  const token = await login(api, credentials.username, credentials.password);

  expect(token.length).toBeGreaterThan(0);
});
