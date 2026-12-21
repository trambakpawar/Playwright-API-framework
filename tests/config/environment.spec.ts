import { expect, test } from '@playwright/test';
import { loadEnvironment } from '../../config/environment';

test('selects endpoints and credentials for the chosen environment', () => {
  const config = loadEnvironment({
    TEST_ENV: 'qa',
    QA_BASE_URL: 'https://qa-api.example.com',
    QA_AUTH_BASE_URL: 'https://qa-auth.example.com',
    QA_AUTH_USERNAME: 'qa-user',
    QA_AUTH_PASSWORD: 'qa-password',
    QA_DATABASE_URL: 'postgresql://qa-db',
    BASE_URL: 'https://generic-api.example.com',
    AUTH_BASE_URL: 'https://generic-auth.example.com',
  });

  expect(config).toMatchObject({
    targetEnvironment: 'qa',
    baseURL: 'https://qa-api.example.com',
    authBaseURL: 'https://qa-auth.example.com',
    authUsername: 'qa-user',
    authPassword: 'qa-password',
    databaseUrl: 'postgresql://qa-db',
  });
});

test('uses generic endpoint overrides for development', () => {
  const config = loadEnvironment({
    TEST_ENV: 'dev',
    BASE_URL: 'https://dev-api.example.com',
    AUTH_BASE_URL: 'https://dev-auth.example.com',
  });

  expect(config.baseURL).toBe('https://dev-api.example.com');
  expect(config.authBaseURL).toBe('https://dev-auth.example.com');
});

test('uses the development demo endpoints when selected without overrides', () => {
  const config = loadEnvironment({ TEST_ENV: 'dev' });

  expect(config.targetEnvironment).toBe('dev');
  expect(config.baseURL).toBe('https://jsonplaceholder.typicode.com');
  expect(config.authBaseURL).toBe('https://dummyjson.com');
});

test('requires a base URL for non-development environments', () => {
  expect(() =>
    loadEnvironment({
      TEST_ENV: 'uat',
      BASE_URL: 'https://dev-api.example.com',
      API_BASE_URL: 'https://legacy-dev-api.example.com',
    }),
  ).toThrow('Set UAT_BASE_URL');
});

test('rejects unsupported environment names', () => {
  expect(() => loadEnvironment({ TEST_ENV: 'production' })).toThrow(
    'Invalid TEST_ENV',
  );
});
