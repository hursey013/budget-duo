import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3100';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL, serviceWorkers: 'block' },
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
  webServer: {
    command: 'vite --mode e2e --host 127.0.0.1 --port 3100 --strictPort',
    url: baseURL,
    reuseExistingServer: false,
    env: {
      VITE_FIREBASE_API_KEY: 'budgetduo-browser-test-key',
      VITE_FIREBASE_AUTH_DOMAIN: 'budgetduo-browser-test.invalid',
      VITE_FIREBASE_DATABASE_URL: 'https://budgetduo-browser-test.firebaseio.com',
      VITE_FIREBASE_PROJECT_ID: 'budgetduo-browser-test',
      VITE_FIREBASE_STORAGE_BUCKET: 'budgetduo-browser-test.invalid',
      VITE_FIREBASE_MESSAGING_SENDER_ID: '123456789',
      VITE_FIREBASE_APP_ID: '1:123456789:web:budgetduo-browser-test',
      VITE_FIREBASE_MEASUREMENT_ID: '',
      VITE_FIREBASE_OAUTH_REDIRECT: 'false'
    }
  }
});
