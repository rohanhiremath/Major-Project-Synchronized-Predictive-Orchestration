/**
 * Playwright visual regression tests
 * Tests visual appearance consistency across light/dark themes
 */

import { test, expect } from '@playwright/test'

test.describe('Visual Regression Tests', () => {
  test('simulation stage light theme', async ({ page }) => {
    // Navigate
    await page.goto('http://localhost:5173')

    // Select spike scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for simulation stage
    await page.waitForURL(/.*simulation.*/i, { timeout: 5000 })
    await page.waitForLoadState('networkidle')

    // Ensure light theme (remove dark class if present)
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark')
    })

    // Wait for content to settle
    await page.waitForTimeout(1000)

    // Take screenshot
    await expect(page).toHaveScreenshot('simulation-stage-light.png', {
      fullPage: false,
      maxDiffPixels: 100,
    })
  })

  test('simulation stage dark theme', async ({ page }) => {
    // Navigate
    await page.goto('http://localhost:5173')

    // Select spike scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for simulation stage
    await page.waitForURL(/.*simulation.*/i, { timeout: 5000 })
    await page.waitForLoadState('networkidle')

    // Enable dark theme
    await page.evaluate(() => {
      document.documentElement.classList.add('dark')
    })

    // Wait for styles to apply
    await page.waitForTimeout(1000)

    // Take screenshot
    await expect(page).toHaveScreenshot('simulation-stage-dark.png', {
      fullPage: false,
      maxDiffPixels: 100,
    })
  })

  test('results page light theme', async ({ page }) => {
    // Navigate and complete simulation
    await page.goto('http://localhost:5173')
    await page.locator('button:has-text("Spike")').click()

    // Wait for results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Ensure light theme
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark')
    })

    await page.waitForTimeout(1000)

    // Take screenshot
    await expect(page).toHaveScreenshot('results-page-light.png', {
      fullPage: true,
      maxDiffPixels: 100,
    })
  })

  test('results page dark theme', async ({ page }) => {
    // Navigate and complete simulation
    await page.goto('http://localhost:5173')
    await page.locator('button:has-text("Spike")').click()

    // Wait for results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Enable dark theme
    await page.evaluate(() => {
      document.documentElement.classList.add('dark')
    })

    await page.waitForTimeout(1000)

    // Take screenshot
    await expect(page).toHaveScreenshot('results-page-dark.png', {
      fullPage: true,
      maxDiffPixels: 100,
    })
  })

  test('mobile viewport light theme', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Navigate
    await page.goto('http://localhost:5173')

    // Ensure light theme
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark')
    })

    await page.waitForTimeout(500)

    // Take screenshot
    await expect(page).toHaveScreenshot('mobile-hero-light.png', {
      fullPage: true,
      maxDiffPixels: 50,
    })
  })

  test('mobile viewport dark theme', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Navigate
    await page.goto('http://localhost:5173')

    // Enable dark theme
    await page.evaluate(() => {
      document.documentElement.classList.add('dark')
    })

    await page.waitForTimeout(500)

    // Take screenshot
    await expect(page).toHaveScreenshot('mobile-hero-dark.png', {
      fullPage: true,
      maxDiffPixels: 50,
    })
  })

  test('mobile simulation stage light theme', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Ensure light theme
    await page.evaluate(() => {
      document.documentElement.classList.remove('dark')
    })

    await page.waitForTimeout(1000)

    // Take screenshot
    await expect(page).toHaveScreenshot('mobile-simulation-light.png', {
      fullPage: true,
      maxDiffPixels: 100,
    })
  })

  test('mobile simulation stage dark theme', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Enable dark theme
    await page.evaluate(() => {
      document.documentElement.classList.add('dark')
    })

    await page.waitForTimeout(1000)

    // Take screenshot
    await expect(page).toHaveScreenshot('mobile-simulation-dark.png', {
      fullPage: true,
      maxDiffPixels: 100,
    })
  })

  test('tablet viewport', async ({ page }) => {
    // Set tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 })

    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    await page.waitForTimeout(500)

    // Take screenshot
    await expect(page).toHaveScreenshot('tablet-simulation.png', {
      fullPage: true,
      maxDiffPixels: 100,
    })
  })

  test('desktop viewport wide', async ({ page }) => {
    // Set wide desktop viewport
    await page.setViewportSize({ width: 1440, height: 900 })

    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    await page.waitForTimeout(500)

    // Take screenshot
    await expect(page).toHaveScreenshot('desktop-simulation-wide.png', {
      fullPage: false,
      maxDiffPixels: 100,
    })
  })

  test('playback controls visual state', async ({ page }) => {
    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Find playback controls section
    const controls = page.locator('[role="region"][aria-label*="Playback"]')

    await page.waitForTimeout(500)

    // Take screenshot of controls
    await expect(controls).toHaveScreenshot('playback-controls.png', {
      maxDiffPixels: 50,
    })
  })

  test('pod grid visual appearance', async ({ page }) => {
    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Wait for pods to render
    await page.waitForTimeout(1000)

    // Find simulation panels
    const panels = page.locator('div').filter({ hasText: /Reactive|Predictive/ }).first()

    // Take screenshot
    await expect(panels).toHaveScreenshot('pod-grid-panel.png', {
      maxDiffPixels: 50,
    })
  })

  test('disclaimer visibility on results', async ({ page }) => {
    // Navigate
    await page.goto('http://localhost:5173')

    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Find disclaimer
    const disclaimer = page.locator('text=Simulated model for illustration')

    // Take screenshot
    await expect(disclaimer).toHaveScreenshot('disclaimer-banner.png', {
      maxDiffPixels: 20,
    })
  })
})
