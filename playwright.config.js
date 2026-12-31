import { defineConfig } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    timeout: 30000,
    use: {
        baseURL: 'http://localhost:8899',
        viewport: { width: 1280, height: 800 },
    },
    webServer: {
        command: 'node tests/serve.mjs',
        url: 'http://localhost:8899',
        reuseExistingServer: true,
        timeout: 10000,
    },
});
