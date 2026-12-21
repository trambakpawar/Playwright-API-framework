
import { defineConfig } from '@playwright/test';
import { config } from './config/environment';

export default defineConfig({

  testDir: './tests',

  fullyParallel: true,

  retries: 1,

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {
    baseURL: config.baseURL,
    extraHTTPHeaders: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiToken}`
    }
  },

  timeout: 30000
});
