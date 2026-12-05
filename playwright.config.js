import { defineConfig } from '@playwright/test';

const baseURL = process.env.BUDGETDUO_E2E_URL || 'http://127.0.0.1:3000';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: { executablePath: process.env.BUDGETDUO_CHROMIUM_EXECUTABLE }
      }
    },
    { name: 'firefox', use: { browserName: 'firefox' } }
  ],
  webServer: process.env.BUDGETDUO_E2E_URL ? undefined : {
    command: 'npm start',
    url: baseURL,
    reuseExistingServer: false
  }
});
