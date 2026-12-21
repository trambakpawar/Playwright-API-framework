import { expect, test } from '@playwright/test';
import { ApiRequestBuilder } from '../../utils/apiUtils';
import { createAuthStrategy } from '../../utils/authStrategies';
import { createUser } from '../../utils/userFactory';

test('builds request options from headers, query params, and body', () => {
  const options = new ApiRequestBuilder()
    .withHeader('X-Test', 'true')
    .withQueryParam('limit', 5)
    .withBody({ name: 'Sample' })
    .build();

  expect(options).toEqual({
    headers: { 'X-Test': 'true' },
    params: { limit: 5 },
    data: { name: 'Sample' },
  });
});

test('uses bearer auth only when a token is configured', () => {
  expect(createAuthStrategy().getHeaders()).toEqual({});
  expect(createAuthStrategy('test-token').getHeaders()).toEqual({
    Authorization: 'Bearer test-token',
  });
});

test('creates unique user payloads and allows overrides', () => {
  const firstUser = createUser({ name: 'Custom User' });
  const secondUser = createUser();

  expect(firstUser.name).toBe('Custom User');
  expect(firstUser.username).not.toBe(secondUser.username);
  expect(firstUser.email).toContain('@example.test');
});
