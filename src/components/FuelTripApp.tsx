'use client'

import { useMemo, useState } from 'react'
import { FillUpCalculator } from '@/components/FillUpCalculator'
import { FillUpResults } from '@/components/FillUpResults'
import { SettingsModal } from '@/components/SettingsModal'
import { TripCostSection } from '@/components/TripCostSection'
import {
  calculateFillUp,
  calculateTripCost,
  fuelLabel,
  validateFillUpInputs,
  vehicleDisplayName,
} from '@/lib/calculations'
import { useVehicleSettings } from '@/hooks/useVehicleSettings'
import type { FillUpInputs, TargetFillPreset } from '@/types'

const DEFAULT_FILL_UP: FillUpInputs = {
  currentFuelPercent: 25,
  targetFuelPercent: 100,
  gasPricePerGallon: 3.5,
}

export function FuelTripApp() {
  const { settings, updateSettings, loaded } = useVehicleSettings()
  const [fillUpInputs, setFillUpInputs] = useState(DEFAULT_FILL_UP)
  const [targetPreset, setTargetPreset] = useState<TargetFillPreset>('100')
  const [tripDistanceMiles, setTripDistanceMiles] = useState(150)
  const [tripExpanded, setTripExpanded] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const validation = useMemo(
    () => validateFillUpInputs(fillUpInputs, settings),
    [fillUpInputs, settings],
  )

  const fillUpResult = useMemo(() => {
    if (!validation.valid) return null
    return calculateFillUp(fillUpInputs, settings)
  }, [fillUpInputs, settings, validation.valid])

  const tripResult = useMemo(
    () =>
      calculateTripCost(
        tripDistanceMiles,
        fillUpInputs.gasPricePerGallon,
        settings,
        fillUpInputs.targetFuelPercent,
      ),
    [
      tripDistanceMiles,
      fillUpInputs.gasPricePerGallon,
      fillUpInputs.targetFuelPercent,
      settings,
    ],
  )

  if (!loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <p className="text-sm text-text-secondary">Loading…</p>
      </div>
    )
  }

  return (
    <>
      <section className="bg-primary px-4 pb-14 pt-10 sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-4xl">
            Personal fuel cost calculator
          </h1>
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-3xl space-y-6 px-4 pb-10 sm:px-6">
        <section className="card -mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
              Saved vehicle
            </p>
            <p className="mt-0.5 truncate text-lg font-semibold text-text">
              {vehicleDisplayName(settings)}
            </p>
            <p className="mt-0.5 text-sm text-text-secondary">
              {settings.mpg} MPG · {fuelLabel(settings.fuelType)} ·{' '}
              {settings.tankSizeGallons} gal tank
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="btn-primary shrink-0"
          >
            Settings
          </button>
        </section>

        <FillUpCalculator
          inputs={fillUpInputs}
          targetPreset={targetPreset}
          onInputsChange={setFillUpInputs}
          onTargetPresetChange={setTargetPreset}
          errors={validation.errors}
        />

        <FillUpResults
          result={fillUpResult}
          vehicle={settings}
          valid={validation.valid}
        />

        <TripCostSection
          tripDistanceMiles={tripDistanceMiles}
          gasPricePerGallon={fillUpInputs.gasPricePerGallon}
          targetFuelPercent={fillUpInputs.targetFuelPercent}
          onTripDistanceChange={setTripDistanceMiles}
          result={tripResult}
          vehicle={settings}
          expanded={tripExpanded}
          onToggle={() => setTripExpanded((v) => !v)}
        />
      </div>

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onClose={() => setSettingsOpen(false)}
        onSave={updateSettings}
      />
    </>
  )
}
