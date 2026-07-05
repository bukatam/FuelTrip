'use client'

import { useState } from 'react'
import type { VehicleSettings } from '@/types'
import {
  normalizeVin,
  validateVinFormat,
  vinResultToVehicleSettings,
  VinLookupError,
} from '@/lib/nhtsaVin'
import type { VinDecodeResult } from '@/lib/nhtsaVin'
import { lookupVin } from '@/lib/vinLookup'
import { fuelLabel } from '@/lib/calculations'

interface VinLookupSectionProps {
  settings: VehicleSettings
  onApply: (settings: VehicleSettings) => void
}

export function VinLookupSection({ settings, onApply }: VinLookupSectionProps) {
  const [vin, setVin] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [suggestedVin, setSuggestedVin] = useState<string | null>(null)
  const [summary, setSummary] = useState<VinDecodeResult | null>(null)
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null)

  const applyDecoded = (decoded: VinDecodeResult) => {
    setSummary(decoded)
    onApply(
      vinResultToVehicleSettings(decoded, {
        mpg: settings.mpg,
        tankSizeGallons: settings.tankSizeGallons,
      }),
    )
    setConfirmMessage(
      decoded.correctedVin
        ? `Vehicle found using corrected VIN ${decoded.correctedVin}. Please confirm your MPG and tank size before saving.`
        : 'Vehicle details found. Please confirm your MPG and tank size before saving.',
    )
  }

  const handleLookup = async (vinToLookup?: string) => {
    const normalized = normalizeVin(vinToLookup ?? vin)
    const formatError = validateVinFormat(normalized)
    if (formatError) {
      setError(formatError)
      setSummary(null)
      setConfirmMessage(null)
      setSuggestedVin(null)
      return
    }

    setLoading(true)
    setError(null)
    setSummary(null)
    setConfirmMessage(null)
    setSuggestedVin(null)

    try {
      const decoded = await lookupVin(normalized, settings.year || undefined)
      if (vinToLookup) setVin(normalized)
      applyDecoded(decoded)
    } catch (e) {
      if (e instanceof VinLookupError && e.suggestedVin) {
        setSuggestedVin(e.suggestedVin)
      }
      setError(
        e instanceof Error ? e.message : 'VIN lookup failed. Please try again.',
      )
      setSummary(null)
      setConfirmMessage(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-xl border border-border bg-highlight/60 p-4">
      <h3 className="text-sm font-semibold text-text">
        Don&apos;t know your engine type? Use VIN lookup
      </h3>
      <p className="mt-1 text-xs text-text-secondary">
        Enter your 17-character VIN to auto-fill year, make, model, trim, and
        engine details from NHTSA.
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label-text" htmlFor="vin-input">
            VIN
          </label>
          <input
            id="vin-input"
            type="text"
            value={vin}
            onChange={(e) => {
              setVin(e.target.value.toUpperCase())
              setError(null)
              setSuggestedVin(null)
            }}
            maxLength={17}
            placeholder="e.g. JM1GJ1V52G1485154"
            className="input-field font-mono uppercase tracking-wide"
            autoComplete="off"
            spellCheck={false}
          />
        </div>
        <button
          type="button"
          onClick={() => handleLookup()}
          disabled={loading}
          className="btn-primary shrink-0 disabled:opacity-60"
        >
          {loading ? 'Looking up…' : 'Look up VIN'}
        </button>
      </div>

      <p className="mt-2 text-xs text-text-secondary">
        Your VIN is only used to identify your vehicle specs. It is not saved
        unless you choose to save the vehicle details.
      </p>

      {error && (
        <div className="mt-3 space-y-2">
          <p className="text-sm text-error">{error}</p>
          {suggestedVin && (
            <button
              type="button"
              onClick={() => handleLookup(suggestedVin)}
              disabled={loading}
              className="text-sm font-medium text-primary underline hover:text-primary-hover"
            >
              Try corrected VIN: {suggestedVin}
            </button>
          )}
        </div>
      )}

      {confirmMessage && !error && (
        <p className="mt-3 rounded-lg border border-primary/20 bg-card px-3 py-2 text-sm text-text">
          {confirmMessage}
        </p>
      )}

      {summary && (
        <div className="mt-4 rounded-lg border border-border bg-card p-4 text-sm">
          <p className="font-semibold text-text">Decoded vehicle</p>
          <dl className="mt-2 grid gap-1.5 text-text-secondary sm:grid-cols-2">
            <Item label="Year" value={summary.year} />
            <Item label="Make" value={summary.make} />
            <Item label="Model" value={summary.model} />
            <Item label="Trim" value={summary.trim || '—'} />
            <Item label="Engine" value={summary.engineType || '—'} />
            <Item
              label="Engine size"
              value={
                summary.engineSizeLiters
                  ? `${summary.engineSizeLiters}L`
                  : '—'
              }
            />
            <Item label="Cylinders" value={summary.cylinders || '—'} />
            <Item
              label="Fuel type"
              value={
                summary.fuelTypeRaw
                  ? `${summary.fuelTypeRaw} (${fuelLabel(summary.fuelType)})`
                  : fuelLabel(summary.fuelType)
              }
            />
          </dl>
        </div>
      )}
    </div>
  )
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide">{label}</dt>
      <dd className="text-text">{value}</dd>
    </div>
  )
}
