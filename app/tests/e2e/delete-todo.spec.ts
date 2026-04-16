import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
})

test('removes a todo item when delete button is clicked', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await page.getByRole('button', { name: /delete buy milk/i }).click()
  await expect(page.getByText('Buy milk')).not.toBeVisible()
})

test('leaves other items intact after deletion', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await page.getByRole('textbox').fill('Walk dog')
  await page.getByRole('button', { name: /add/i }).click()
  await page.getByRole('button', { name: /delete buy milk/i }).click()
  await expect(page.getByText('Walk dog')).toBeVisible()
})

test('shows empty state after last item is deleted', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await page.getByRole('button', { name: /delete buy milk/i }).click()
  await expect(page.getByTestId('empty-state')).toBeVisible()
})
