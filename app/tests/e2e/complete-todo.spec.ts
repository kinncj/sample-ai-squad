import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
  // Add a todo to work with
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
})

test('marks a todo as complete when checkbox is clicked', async ({ page }) => {
  await page.getByRole('checkbox', { name: /toggle buy milk/i }).click()
  await expect(page.getByRole('checkbox', { name: /toggle buy milk/i })).toBeChecked()
})

test('applies strikethrough when todo is completed', async ({ page }) => {
  await page.getByRole('checkbox', { name: /toggle buy milk/i }).click()
  const title = page.getByTestId('todo-title')
  await expect(title).toHaveCSS('text-decoration', /line-through/)
})

test('unmarks a completed todo when checkbox is clicked again', async ({ page }) => {
  const checkbox = page.getByRole('checkbox', { name: /toggle buy milk/i })
  await checkbox.click()
  await checkbox.click()
  await expect(checkbox).not.toBeChecked()
})
