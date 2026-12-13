import { expect, test } from '@playwright/test'

test.describe('FirstApply Public E2E', () => {
    test('homepage renders and guest browsing works', async ({ page }) => {
        await page.goto('/')
        await expect(
            page.getByRole('heading', { name: /find your next job/i }),
        ).toBeVisible()

        await page.getByRole('link', { name: /explore jobs/i }).first().click()
        await expect(page).toHaveURL(/\/jobs/)
        await expect(
            page.getByRole('heading', { name: /explore opportunities/i }),
        ).toBeVisible()
    })

    test('company directory, auth pages, and 404 route work', async ({
        page,
    }) => {
        await page.goto('/companies')
        await expect(
            page.getByRole('heading', { name: /discover companies/i }),
        ).toBeVisible()

        await page.goto('/login?redirect=%2Fjobs')
        await expect(
            page.getByRole('heading', { name: /welcome back/i }),
        ).toBeVisible()

        await page.goto('/non-existent-route')
        await expect(
            page.getByRole('heading', { name: /page not found/i }),
        ).toBeVisible()
    })
})
