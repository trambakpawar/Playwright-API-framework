import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { expect, test } from '@playwright/test';
import { environment } from '../../config/environment';
import { getAuthCredentials } from '../../utils/authUtils';
import loginSchema from '../../schemas/login.schema.json';
import userSchema from '../../schemas/user.schema.json';
import testData from '../../test-data/testData.json';

const ajv = new Ajv();
addFormats(ajv);

test('validates the user response against its JSON schema', async ({
  request,
}) => {
  const response = await request.get('/users/1');
  expect(response.status()).toBe(200);

  const validate = ajv.compile(userSchema);
  expect(validate(await response.json()), JSON.stringify(validate.errors)).toBe(
    true,
  );
});

test('validates the login response against its JSON schema', async ({
  request,
}) => {
  if (!environment.authBaseURL) {
    throw new Error('Authentication base URL is not configured');
  }

  const credentials = getAuthCredentials(testData.login);
  const response = await request.post(`${environment.authBaseURL}/auth/login`, {
    data: credentials,
  });
  expect(response.status()).toBe(200);

  const validate = ajv.compile(loginSchema);
  expect(validate(await response.json()), JSON.stringify(validate.errors)).toBe(
    true,
  );
});
