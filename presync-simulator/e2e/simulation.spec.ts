/**
 * Playwright end-to-end tests
 * Tests user flows: scenario selection, playback, and results
 */

import { test, expect } from '@playwright/test'

test.describe('PreSync Simulator E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the app
    await page.goto('http://localhost:5173')
  })

  test('spike scenario: select spike, play, and see results', async ({ page }) => {
    // 1. Expect to see hero section
    await expect(page.locator('text=PreSync Simulator')).toBeVisible()

    // 2. Click spike scenario button
    const spikeButton = page.locator('button:has-text("Spike")')
    await spikeButton.click()

    // 3. Wait for simulation stage to appear
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // 4. Wait for simulation to complete (or manually trigger)
    // The simulation should auto-complete when isRunning = false
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // 5. Verify results summary appears
    await expect(page.locator('text=Results')).toBeVisible()

    // 6. Verify disclaimer is visible on results page
    await expect(page.locator('text=Simulated model for illustration')).toBeVisible()
  })

  test('scenario selection and playback controls', async ({ page }) => {
    // Click spike scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for simulation stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Find play button
    const playButton = page.locator('button[aria-label*="Play"]')
    await expect(playButton).toBeVisible()

    // Click play
    await playButton.click()

    // Verify button changes to pause (aria-label updates)
    await expect(page.locator('button[aria-label*="Pause"]')).toBeVisible()
  })

  test('playback controls: restart button', async ({ page }) => {
    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Find restart button
    const restartButton = page.locator('button[aria-label*="Restart"]')
    await expect(restartButton).toBeVisible()

    // Click restart
    await restartButton.click()

    // Timeline should reset (this is verified by aria-label on scrubber)
    const scrubber = page.locator('input[type="range"]')
    await expect(scrubber).toHaveValue('0')
  })

  test('speed control buttons', async ({ page }) => {
    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Find speed buttons
    const speed1xButton = page.locator('button:has-text("1x")')
    const speed2xButton = page.locator('button:has-text("2x")')

    await expect(speed1xButton).toBeVisible()
    await expect(speed2xButton).toBeVisible()

    // 1x should be active by default
    await expect(speed1xButton).toHaveClass(/bg-predictive-600/)

    // Click 2x
    await speed2xButton.click()

    // 2x should now be active
    await expect(speed2xButton).toHaveClass(/bg-predictive-600/)
  })

  test('scrubber slider interaction', async ({ page }) => {
    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Find scrubber
    const scrubber = page.locator('input[type="range"]')

    // Should start at 0
    await expect(scrubber).toHaveValue('0')

    // Move scrubber to middle
    await scrubber.fill('50')

    // Verify time display updates
    const timeDisplay = page.locator('text=/\\d+ \\/ \\d+s/')
    await expect(timeDisplay).toContainText('50')
  })

  test('advanced settings: expand and adjust', async ({ page }) => {
    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Find and click Advanced Settings summary
    const summary = page.locator('text=Advanced Settings')
    await summary.click()

    // Settings should expand
    await expect(page.locator('text=Pod Startup Delay')).toBeVisible()

    // Find reset button
    const resetButton = page.locator('button:has-text("Reset to Defaults")')
    await expect(resetButton).toBeVisible()
  })

  test('disclaimer visible on results page', async ({ page }) => {
    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Disclaimer should be visible
    const disclaimer = page.locator('text=Simulated model for illustration')
    await expect(disclaimer).toBeVisible()

    // Check that disclaimer is in view (not below fold)
    await expect(disclaimer).toBeInViewport()
  })

  test('keyboard navigation: tab through buttons', async ({ page }) => {
    // Select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Press Tab to move focus
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')

    // A button should have focus (visible outline)
    const focused = await page.evaluate(() => document.activeElement?.tagName)
    expect(focused).toBe('BUTTON')
  })

  test('play again button on results', async ({ page }) => {
    // Run simulation
    await page.locator('button:has-text("Spike")').click()

    // Wait for results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Find "Play Again" button
    const playAgainButton = page.locator('button:has-text("Play Again")')
    await expect(playAgainButton).toBeVisible()

    // Click it
    await playAgainButton.click()

    // Should return to live simulation
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })
  })

  test('try new scenario button on results', async ({ page }) => {
    // Run simulation
    await page.locator('button:has-text("Spike")').click()

    // Wait for results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Find "Try a Different Scenario" button
    const newScenarioButton = page.locator('button:has-text("Try a Different Scenario")')
    await expect(newScenarioButton).toBeVisible()

    // Click it
    await newScenarioButton.click()

    // Should return to hero/scenarios
    await expect(page.locator('text=Choose a scenario')).toBeVisible({ timeout: 5000 })
  })

  test('mobile viewport: responsive layout', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 })

    // Navigate and select scenario
    await page.locator('button:has-text("Spike")').click()

    // Wait for stage
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // All elements should be visible without horizontal scroll
    const bodyWidth = await page.evaluate(() => document.body.offsetWidth)
    const viewportWidth = 375

    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1) // Allow 1px for rounding

    // Buttons should still be accessible
    const playButton = page.locator('button[aria-label*="Play"]')
    await expect(playButton).toBeVisible()
  })

  test('dark mode toggle (if available)', async ({ page }) => {
    // Check if dark mode toggle exists
    const darkModeToggle = page.locator('button[aria-label*="dark"]')

    if (await darkModeToggle.isVisible()) {
      // Toggle dark mode
      await darkModeToggle.click()

      // Page should still be readable
      await expect(page.locator('text=PreSync Simulator')).toBeVisible()

      // Toggle back
      await darkModeToggle.click()
    }
  })

  test('ramp scenario flow', async ({ page }) => {
    // Select ramp scenario
    await page.locator('button:has-text("Ramp")').click()

    // Wait for simulation
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Should complete and show results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })

    // Disclaimer should be visible
    await expect(page.locator('text=Simulated model for illustration')).toBeVisible()
  })

  test('wave scenario flow', async ({ page }) => {
    // Select wave scenario
    await page.locator('button:has-text("Wave")').click()

    // Wait for simulation
    await expect(page.locator('text=Live Simulation')).toBeVisible({ timeout: 5000 })

    // Should complete and show results
    await expect(page.locator('text=Results')).toBeVisible({ timeout: 10000 })
  })

  test('page title is correct', async ({ page }) => {
    await expect(page).toHaveTitle(/PreSync/i)
  })

  test('meta description exists', async ({ page }) => {
    const metaDescription = page.locator('meta[name="description"]')
    await expect(metaDescription).toHaveAttribute('content', /predictive autoscaling/i)
  })
})
