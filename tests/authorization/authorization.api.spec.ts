import { expect, test } from '../fixtures/apiTest';
import { environment } from '../../config/environment';
import { getAuthCredentials, login } from '../../utils/authUtils';
import { ApiRequestBuilder } from '../../utils/apiUtils';
import testData from '../../test-data/testData.json';

test('uses a bearer token to access the current-user endpoint', async ({
  api,
}) => {
  const credentials = getAuthCredentials(testData.login);
  const token = await login(api, credentials.username, credentials.password);
  if (!environment.authBaseURL) {
    throw new Error('Authentication base URL is not configured');
  }

  const options = new ApiRequestBuilder()
    .withHeader('Authorization', `Bearer ${token}`)
    .build();
  const response = await api.get(`${environment.authBaseURL}/auth/me`, options);

  expect(response.status()).toBe(200);
  expect((await response.json()).username).toBe(credentials.username);
});
