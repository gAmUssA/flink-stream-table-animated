// @ts-check
// Contract check against the real playground (sql.selectstar.stream), kept out of the main suite,
// which stubs the playground (tests/fixtures.cjs). It loads the embed but never presses Run, so
// it opens no Flink session. See docs/adr/0001-embed-the-playground.md.
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests/contract',
  testMatch: '**/*.contract.cjs',
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-contract' }]] : 'list',
  use: { baseURL: 'http://localhost:3000', trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npx serve dist -l 3000',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
