const { defineConfig, devices } = require('@playwright/test');
const path = require('path');
const fs = require('fs');
const port = 3100;
const dir = path.join(__dirname, '.test-data');
fs.mkdirSync(dir, { recursive: true });
// Каждый запуск получает отдельную БД; обычная база разработчика не затрагивается.
const db = process.env.SANTA_E2E_DB || path.join(dir, `e2e-${process.pid}.sqlite`);
process.env.SANTA_E2E_DB = db;
const baseURL = `http://127.0.0.1:${port}`;
module.exports = defineConfig({
  testDir: './tests/e2e', timeout: 30000, fullyParallel: false, workers: 1, retries: 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: { baseURL, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [{ name: process.env.PW_BROWSER === 'chromium' ? 'chromium' : 'chrome', use: { ...devices['Desktop Chrome'], ...(process.env.PW_BROWSER === 'chromium' ? {} : { channel: 'chrome' }) } }],
  webServer: { command: 'node src/server.js', url: baseURL, reuseExistingServer: false, timeout: 30000,
    env: { PORT: String(port), DB_FILE: db, JWT_SECRET: 'e2e_test_secret', NODE_ENV: 'test' } },
});
