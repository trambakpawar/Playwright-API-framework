
import { defineConfig } from '@playwright/test';
import { environment } from './config/environment';
import { createAuthStrategy } from './utils/authStrategies';

const authStrategy = createAuthStrategy(environment.apiToken);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: environment.baseURL,
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      ...authStrategy.getHeaders(),
    },
    trace: 'on-first-retry',
  },
  timeout: 30000,
});
