import { expect, test } from '@playwright/test';
import { environment } from '../../config/environment';
import { getAuthCredentials, login } from '../../utils/authUtils';
import testData from '../../test-data/testData.json';

test('uses a bearer token to access the current-user endpoint', async ({
  request,
}) => {
  const credentials = getAuthCredentials(testData.login);
  const token = await login(request, credentials.username, credentials.password);
  if (!environment.authBaseURL) {
    throw new Error('Authentication base URL is not configured');
  }

  const response = await request.get(`${environment.authBaseURL}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  expect(response.status()).toBe(200);
  expect((await response.json()).username).toBe(credentials.username);
});
