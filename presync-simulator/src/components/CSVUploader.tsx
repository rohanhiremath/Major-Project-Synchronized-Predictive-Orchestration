/**
 * CSV Uploader — allows users to import their own traffic data.
 * Validates file format and displays success/error feedback.
 */

import React, { useRef, useState } from 'react'
import { Button } from './ui/Button'
import { importCSV } from '@/engine/csv-importer'
import { useSimulation } from '@/context/SimulationContext'

export interface CSVUploaderProps {
  onSuccess?: (data: number[]) => void
  onError?: (error: string) => void
}

/**
 * CSVUploader — file input + validation + feedback.
 * Integrates with SimulationContext to store imported data.
 */
export function CSVUploader({ onSuccess, onError }: CSVUploaderProps): React.ReactElement {
  const { setImportedTrafficData, config } = useSimulation()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState<string>('')

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setStatus('loading')
    setMessage('')

    try {
      const text = await file.text()
      const result = importCSV(text, config.durationSec)

      if (!result.success) {
        setStatus('error')
        setMessage(result.error || 'Unknown error')
        onError?.(result.error || 'Unknown error')
        return
      }

      // Success
      setStatus('success')
      setMessage(`Loaded ${result.data?.length || 0} data points`)
      setImportedTrafficData(result.data || null)
      onSuccess?.(result.data || [])

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      // Auto-dismiss success message after 3 seconds
      setTimeout(() => setStatus('idle'), 3000)
    } catch (err) {
      setStatus('error')
      const errorMsg = err instanceof Error ? err.message : 'Failed to read file'
      setMessage(errorMsg)
      onError?.(errorMsg)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative inline-block">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt"
          onChange={handleFileSelect}
          disabled={status === 'loading'}
          className="sr-only"
          aria-label="Upload CSV file"
        />
        <Button
          variant="secondary"
          size="md"
          onClick={() => fileInputRef.current?.click()}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Uploading...' : 'Upload your data'}
        </Button>
      </div>

      {/* Feedback message */}
      {message && (
        <div
          className={`text-sm px-3 py-2 rounded-lg ${
            status === 'success'
              ? 'bg-predictive-100 text-predictive-900'
              : 'bg-violation-100 text-violation-700'
          }`}
          role="status"
          aria-live="polite"
        >
          {status === 'success' && <span className="inline-block mr-2">Done</span>}
          {status === 'error' && <span className="inline-block mr-2">!</span>}
          {message}
        </div>
      )}

      {/* Help text */}
      <div className="text-xs text-gray-700">
        CSV format: single column of RPS values, 60–3600 rows. Optional header row.
      </div>
    </div>
  )
}
