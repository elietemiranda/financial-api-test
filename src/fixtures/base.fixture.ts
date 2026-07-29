import { test as base } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { RequestHelper } from '../helpers/request.helper';

/**
 * Custom test fixture extending Playwright's base test.
 * Provides auth and request helpers to all test specs.
 */
type ApiFixtures = {
  authHelper: AuthHelper;
  requestHelper: RequestHelper;
};

export const test = base.extend<ApiFixtures>({
  authHelper: async ({ request }, use) => {
    const auth = new AuthHelper(request);
    await use(auth);
  },

  requestHelper: async ({ request }, use) => {
    const helper = new RequestHelper(request);
    await use(helper);
  },
});

export { expect } from '@playwright/test';
