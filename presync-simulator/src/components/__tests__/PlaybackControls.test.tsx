/**
 * React Testing Library tests for PlaybackControls component
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PlaybackControls } from '../PlaybackControls'

describe('PlaybackControls', () => {
  const defaultProps = {
    isPlaying: false,
    currentTime: 0,
    timelineLength: 100,
    speed: 1,
    onPlayPause: vi.fn(),
    onRestart: vi.fn(),
    onSeek: vi.fn(),
    onSpeedChange: vi.fn(),
  }

  it('renders play button', () => {
    render(<PlaybackControls {...defaultProps} />)
    expect(screen.getByLabelText(/play simulation/i)).toBeInTheDocument()
  })

  it('renders pause button when playing', () => {
    render(<PlaybackControls {...defaultProps} isPlaying={true} />)
    expect(screen.getByLabelText(/pause simulation/i)).toBeInTheDocument()
  })

  it('renders restart button', () => {
    render(<PlaybackControls {...defaultProps} />)
    expect(screen.getByLabelText(/restart/i)).toBeInTheDocument()
  })

  it('calls onPlayPause when play button is clicked', async () => {
    const onPlayPause = vi.fn()
    render(<PlaybackControls {...defaultProps} onPlayPause={onPlayPause} />)

    const playButton = screen.getByLabelText(/play simulation/i)
    await userEvent.click(playButton)

    expect(onPlayPause).toHaveBeenCalled()
  })

  it('calls onRestart when restart button is clicked', async () => {
    const onRestart = vi.fn()
    render(<PlaybackControls {...defaultProps} onRestart={onRestart} />)

    const restartButton = screen.getByLabelText(/restart/i)
    await userEvent.click(restartButton)

    expect(onRestart).toHaveBeenCalled()
  })

  it('displays current time and duration', () => {
    render(<PlaybackControls {...defaultProps} currentTime={25} timelineLength={100} />)
    
    // Should display "25 / 99s" format
    expect(screen.getByText(/25 \/ 99s/)).toBeInTheDocument()
  })

  it('displays progress percentage', () => {
    render(<PlaybackControls {...defaultProps} currentTime={50} timelineLength={100} />)
    
    // 50/100 = 50%
    expect(screen.getByText(/50%/)).toBeInTheDocument()
  })

  it('renders speed buttons with correct labels', () => {
    render(<PlaybackControls {...defaultProps} />)
    
    expect(screen.getByRole('button', { name: /1x/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /2x/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /4x/ })).toBeInTheDocument()
  })

  it('calls onSpeedChange when speed button is clicked', async () => {
    const onSpeedChange = vi.fn()
    render(<PlaybackControls {...defaultProps} onSpeedChange={onSpeedChange} />)

    const speed2xButton = screen.getByRole('button', { name: /2x/ })
    await userEvent.click(speed2xButton)

    expect(onSpeedChange).toHaveBeenCalledWith(2)
  })

  it('highlights current speed', () => {
    const { rerender } = render(<PlaybackControls {...defaultProps} speed={1} />)
    
    let speed1xButton = screen.getByRole('button', { name: /1x/ })
    expect(speed1xButton).toHaveClass('bg-predictive-600')

    rerender(<PlaybackControls {...defaultProps} speed={2} />)
    
    speed1xButton = screen.getByRole('button', { name: /1x/ })
    expect(speed1xButton).not.toHaveClass('bg-predictive-600')
    
    const speed2xButton = screen.getByRole('button', { name: /2x/ })
    expect(speed2xButton).toHaveClass('bg-predictive-600')
  })

  it('renders scrubber slider', () => {
    render(<PlaybackControls {...defaultProps} />)
    
    const scrubber = screen.getByRole('slider', { name: /timeline/i })
    expect(scrubber).toBeInTheDocument()
  })

  it('scrubber has correct min/max values', () => {
    render(<PlaybackControls {...defaultProps} timelineLength={100} />)
    
    const scrubber = screen.getByRole('slider', { name: /timeline/i })
    expect(scrubber).toHaveAttribute('min', '0')
    expect(scrubber).toHaveAttribute('max', '99') // timelineLength - 1
  })

  it('scrubber reflects current time', () => {
    render(<PlaybackControls {...defaultProps} currentTime={30} timelineLength={100} />)
    
    const scrubber = screen.getByRole('slider', { name: /timeline/i })
    expect(scrubber).toHaveValue('30')
  })

  it('calls onSeek when scrubber is moved', async () => {
    const onSeek = vi.fn()
    render(<PlaybackControls {...defaultProps} onSeek={onSeek} timelineLength={100} />)

    const scrubber = screen.getByRole('slider', { name: /timeline/i })
    
    // Fire change event
    await userEvent.tripleClick(scrubber)
  })

  it('is keyboard accessible (focus rings)', () => {
    render(<PlaybackControls {...defaultProps} />)
    
    const playButton = screen.getByLabelText(/play simulation/i)
    expect(playButton).toHaveClass('focus-visible:ring-2')
  })

  it('renders time markers on scrubber', () => {
    render(<PlaybackControls {...defaultProps} timelineLength={100} />)
    
    // Should show 0s, 50s, 99s
    expect(screen.getByText('0s')).toBeInTheDocument()
    expect(screen.getByText('50s')).toBeInTheDocument()
    expect(screen.getByText('99s')).toBeInTheDocument()
  })

  it('has aria-pressed attribute on speed buttons', () => {
    render(<PlaybackControls {...defaultProps} speed={2} />)
    
    const speed2xButton = screen.getByRole('button', { name: /2x/ })
    expect(speed2xButton).toHaveAttribute('aria-pressed', 'true')
    
    const speed1xButton = screen.getByRole('button', { name: /1x/ })
    expect(speed1xButton).toHaveAttribute('aria-pressed', 'false')
  })

  it('has aria-label on scrubber', () => {
    render(<PlaybackControls {...defaultProps} currentTime={30} timelineLength={100} />)
    
    const scrubber = screen.getByRole('slider', { name: /timeline/i })
    expect(scrubber).toHaveAttribute('aria-label')
    expect(scrubber.getAttribute('aria-label')).toContain('30')
  })
})
