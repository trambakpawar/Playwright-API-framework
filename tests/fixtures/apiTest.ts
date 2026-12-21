import { test as base, expect } from '@playwright/test';
import { ApiClient } from '../../utils/apiUtils';

interface ApiFixtures {
  api: ApiClient;
}

export const test = base.extend<ApiFixtures>({
  api: async ({ request }, use, testInfo) => {
    const api = new ApiClient(request);
    try {
      await use(api);
    } finally {
      if (api.logs.length > 0) {
        await testInfo.attach('api-request-log.json', {
          body: JSON.stringify(api.logs, null, 2),
          contentType: 'application/json',
        });
      }
    }
  },
});

export { expect };
