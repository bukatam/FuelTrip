'use client'

import type { ReactNode } from 'react'
import type { FillUpInputs, TargetFillPreset } from '@/types'

const TARGET_PRESETS: { value: TargetFillPreset; label: string; percent: number }[] = [
  { value: '50', label: '50%', percent: 50 },
  { value: '75', label: '75%', percent: 75 },
  { value: '100', label: '100%', percent: 100 },
]

interface FillUpCalculatorProps {
  inputs: FillUpInputs
  targetPreset: TargetFillPreset
  onInputsChange: (inputs: FillUpInputs) => void
  onTargetPresetChange: (preset: TargetFillPreset) => void
  errors: string[]
}

export function FillUpCalculator({
  inputs,
  targetPreset,
  onInputsChange,
  onTargetPresetChange,
  errors,
}: FillUpCalculatorProps) {
  const update = <K extends keyof FillUpInputs>(key: K, value: FillUpInputs[K]) => {
    onInputsChange({ ...inputs, [key]: value })
  }

  const handlePreset = (preset: TargetFillPreset, percent: number) => {
    onTargetPresetChange(preset)
    update('targetFuelPercent', percent)
  }

  return (
    <section className="card p-6">
      <h2 className="section-title">Fill-up calculator</h2>
      <p className="section-desc">
        Enter your current tank level, target level, and the price at your
        station.
      </p>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Field label="Current gas level (%)">
          <input
            type="range"
            min={0}
            max={100}
            value={inputs.currentFuelPercent}
            onChange={(e) =>
              update('currentFuelPercent', Number(e.target.value))
            }
            className="fuel-range"
          />
          <span className="mt-2 block text-lg font-semibold text-primary">
            {inputs.currentFuelPercent}%
          </span>
        </Field>

        <Field label="Target gas level">
          <div className="flex flex-wrap gap-2">
            {TARGET_PRESETS.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => handlePreset(p.value, p.percent)}
                className={`btn-preset ${
                  targetPreset === p.value
                    ? 'btn-preset-active'
                    : 'btn-preset-inactive'
                }`}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => onTargetPresetChange('custom')}
              className={`btn-preset ${
                targetPreset === 'custom'
                  ? 'btn-preset-active'
                  : 'btn-preset-inactive'
              }`}
            >
              Custom
            </button>
          </div>
          {targetPreset === 'custom' && (
            <input
              type="number"
              min={inputs.currentFuelPercent + 1}
              max={100}
              value={inputs.targetFuelPercent}
              onChange={(e) =>
                update('targetFuelPercent', Number(e.target.value) || 0)
              }
              className="input-field mt-2"
            />
          )}
          {targetPreset !== 'custom' && (
            <span className="mt-2 block text-lg font-semibold text-primary">
              {inputs.targetFuelPercent}%
            </span>
          )}
        </Field>

        <Field label="Gas price per gallon ($)" className="sm:col-span-2">
          <div className="relative max-w-xs">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary">
              $
            </span>
            <input
              type="number"
              min={0.01}
              step={0.01}
              value={inputs.gasPricePerGallon || ''}
              onChange={(e) =>
                update('gasPricePerGallon', Number(e.target.value) || 0)
              }
              placeholder="3.50"
              className="input-field pl-7"
            />
          </div>
        </Field>
      </div>

      {errors.length > 0 && (
        <ul className="error-box mt-4 space-y-1">
          {errors.map((err) => (
            <li key={err}>{err}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label className="label-text">{label}</label>
      {children}
    </div>
  )
}
