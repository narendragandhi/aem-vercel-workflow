import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  testMatch: 'rockstar.spec.ts',
  use: {
    baseURL: 'http://127.0.0.1:5197',
    channel: 'chrome',
    viewport: { width: 1280, height: 720 },
  },
  outputDir: 'tests/e2e/test-results',
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 5197 --strictPort',
    url: 'http://127.0.0.1:5197/rockstar',
    reuseExistingServer: true,
  },
});
