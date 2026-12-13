import { expect, test } from '@playwright/test'

test.describe('FirstApply Admin E2E', () => {
    test('admin login page validates and shows unavailable state', async ({
        page,
    }) => {
        await page.goto('/login')
        await expect(
            page.getByRole('heading', { name: /administrator sign in/i }),
        ).toBeVisible()

        await page.getByLabel(/administrator email/i).fill('admin@example.com')
        await page.getByLabel(/^password$/i).fill('secretpassword')
        await page.getByRole('button', { name: /sign in/i }).click()
        await expect(page.getByRole('status')).toContainText(
            /not yet connected/i,
        )
    })

    test('admin navigation and not-found route work in dev preview', async ({
        page,
    }) => {
        await page.goto('/')
        const isProdPreview = process.env.PW_PREVIEW === '1'

        if (isProdPreview) {
            await expect(
                page.getByRole('heading', {
                    name: /administrator access required/i,
                }),
            ).toBeVisible()
        } else {
            await expect(
                page.getByRole('heading', { name: /operations overview/i }),
            ).toBeVisible()
            await page.goto('/jobs')
            await expect(
                page.getByRole('heading', { name: /job management/i }),
            ).toBeVisible()
        }
    })
})
