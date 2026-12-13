import { defineConfig, devices } from '@playwright/test'

const isPreview = process.env.PW_PREVIEW === '1'
const baseURL = isPreview ? 'http://localhost:4173' : 'http://localhost:5173'

export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    retries: 0,
    use: {
        baseURL,
        trace: 'on-first-retry',
    },
    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] },
        },
    ],
    webServer: {
        command: isPreview ? 'npm run preview' : 'npm run dev',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
    },
})
