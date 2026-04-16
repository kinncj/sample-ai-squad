import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Navigate first so localStorage is accessible, then clear it
  await page.goto('/')
  await page.evaluate(() => localStorage.clear())
})

test('displays todos stored in localStorage on load', async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem(
      'todos',
      JSON.stringify([
        { id: '1', title: 'Buy milk', completed: false, createdAt: '2026-04-16T00:00:00.000Z' },
        { id: '2', title: 'Walk dog', completed: false, createdAt: '2026-04-16T00:00:00.000Z' },
      ])
    )
  })
  await page.goto('/')
  await expect(page.getByText('Buy milk')).toBeVisible()
  await expect(page.getByText('Walk dog')).toBeVisible()
})

test('shows empty state when localStorage has no todos', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('empty-state')).toBeVisible()
})

test('shows call-to-action text in empty state', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText(/no todos yet/i)).toBeVisible()
})
