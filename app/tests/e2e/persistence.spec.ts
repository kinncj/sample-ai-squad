import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
})

test('todos are still visible after page reload', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await page.reload()
  await expect(page.getByText('Buy milk')).toBeVisible()
})

test('completed state is preserved after page reload', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await page.getByRole('checkbox', { name: /toggle buy milk/i }).click()
  await page.reload()
  await expect(page.getByRole('checkbox', { name: /toggle buy milk/i })).toBeChecked()
})
