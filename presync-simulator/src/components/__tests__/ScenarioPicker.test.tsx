/**
 * React Testing Library tests for ScenarioPicker component
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ScenarioPicker } from '../../features/ScenarioPicker'
import { SimulationProvider } from '../../context/SimulationContext'

describe('ScenarioPicker', () => {
  const renderWithProvider = (component: React.ReactElement) => {
    return render(<SimulationProvider>{component}</SimulationProvider>)
  }

  it('renders all scenario buttons with correct titles', () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    expect(screen.getByRole('button', { name: /Steady/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Sudden Spike/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Gradual Ramp/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Daily Wave/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Double Spike/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Unpredictable/ })).toBeInTheDocument()
  })

  it('calls onSelect when scenario is clicked', async () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    const spikeButton = screen.getByRole('button', { name: /Sudden Spike/ })
    await userEvent.click(spikeButton)

    expect(mockOnSelect).toHaveBeenCalledWith('spike')
  })

  it('calls onSelect with correct scenario name for each button', async () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    const rampButton = screen.getByRole('button', { name: /Gradual Ramp/ })
    await userEvent.click(rampButton)

    expect(mockOnSelect).toHaveBeenCalledWith('ramp')
  })

  it('renders scenario descriptions', () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    // Check for descriptions are present (some may be clipped)
    const descriptions = screen.getAllByText(/traffic/)
    expect(descriptions.length).toBeGreaterThan(0)
  })

  it('buttons have proper focus rings', () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    const spikeButton = screen.getByRole('button', { name: /Sudden Spike/ })
    expect(spikeButton).toHaveClass('focus-visible:ring-2')
  })

  it('handles multiple clicks', async () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    const spikeButton = screen.getByRole('button', { name: /Sudden Spike/ })
    const rampButton = screen.getByRole('button', { name: /Gradual Ramp/ })

    await userEvent.click(spikeButton)
    expect(mockOnSelect).toHaveBeenCalledWith('spike')

    await userEvent.click(rampButton)
    expect(mockOnSelect).toHaveBeenCalledWith('ramp')

    expect(mockOnSelect).toHaveBeenCalledTimes(2)
  })

  it('renders all six scenarios including unpredictable', () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    // Count scenario cards (not including upload button)
    const buttons = screen.getAllByRole('button').filter(
      (btn) => !btn.textContent?.includes('Upload') && !btn.textContent?.includes('Simulate'),
    )
    expect(buttons.length).toBe(6)
  })

  it('is keyboard accessible', async () => {
    const mockOnSelect = vi.fn()
    renderWithProvider(<ScenarioPicker onSelect={mockOnSelect} />)

    const spikeButton = screen.getByRole('button', { name: /Sudden Spike/ })
    spikeButton.focus()

    expect(spikeButton).toHaveFocus()

    // Press Enter to activate (userEvent handles keyboard events better)
    await userEvent.keyboard('{Enter}')
  })
})
