'use client'

import { useEffect, useState } from 'react'
import type { VehicleSettings } from '@/types'
import { VehicleSettingsForm } from '@/components/VehicleSettingsForm'

interface SettingsModalProps {
  open: boolean
  settings: VehicleSettings
  onClose: () => void
  onSave: (settings: VehicleSettings) => void
}

export function SettingsModal({
  open,
  settings,
  onClose,
  onSave,
}: SettingsModalProps) {
  const [draft, setDraft] = useState(settings)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setDraft(settings)
      setSaveError(null)
    }
  }, [open, settings])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handleSave = () => {
    if (draft.mpg <= 0) {
      setSaveError('MPG must be greater than 0.')
      return
    }
    if (draft.tankSizeGallons <= 0) {
      setSaveError('Tank size must be greater than 0.')
      return
    }
    onSave(draft)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-text/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close settings"
      />
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-border bg-card p-6 shadow-xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="settings-title" className="text-lg font-semibold text-text">
              Vehicle settings
            </h2>
            <p className="mt-1 text-sm text-text-secondary">
              Saved on this device. Used for fill-up and trip calculations.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-text-secondary hover:bg-highlight"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="mt-6">
          <VehicleSettingsForm settings={draft} onChange={setDraft} />
        </div>

        {saveError && (
          <p className="mt-4 text-sm text-error">{saveError}</p>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-text-secondary hover:bg-highlight"
          >
            Cancel
          </button>
          <button type="button" onClick={handleSave} className="btn-primary">
            Save vehicle
          </button>
        </div>
      </div>
    </div>
  )
}
