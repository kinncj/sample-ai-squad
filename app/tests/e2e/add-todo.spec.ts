import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
  await page.goto('/')
})

test('adds a new todo item when user types and clicks Add', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await expect(page.getByText('Buy milk')).toBeVisible()
})

test('clears the input after adding', async ({ page }) => {
  await page.getByRole('textbox').fill('Buy milk')
  await page.getByRole('button', { name: /add/i }).click()
  await expect(page.getByRole('textbox')).toHaveValue('')
})

test('adds a todo on Enter key press', async ({ page }) => {
  await page.getByRole('textbox').fill('Walk dog')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Walk dog')).toBeVisible()
})

test('shows validation error on empty submit', async ({ page }) => {
  await page.getByRole('button', { name: /add/i }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('does not add item on empty submit', async ({ page }) => {
  await page.getByRole('button', { name: /add/i }).click()
  await expect(page.getByTestId('empty-state')).toBeVisible()
})
