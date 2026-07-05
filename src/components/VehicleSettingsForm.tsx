'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { FuelGrade, VehicleSettings } from '@/types'
import type { MpgBasis } from '@/lib/fuelEconomy'
import {
  fetchMakes,
  fetchModels,
  fetchOptions,
  fetchVehicleDetails,
  fetchYears,
  mapFuelTypeToGrade,
  pickMpg,
} from '@/lib/fuelEconomy'
import type { VehicleSpecs } from '@/lib/fuelEconomyParse'
import { fuelLabel, fuelOctaneLabel, vehicleDisplayName } from '@/lib/calculations'
import { VinLookupSection } from '@/components/VinLookupSection'

const FUEL_TYPES: FuelGrade[] = ['regular', 'midgrade', 'premium', 'diesel']

interface VehicleSettingsFormProps {
  settings: VehicleSettings
  onChange: (settings: VehicleSettings) => void
}

export function VehicleSettingsForm({
  settings,
  onChange,
}: VehicleSettingsFormProps) {
  const [lookupYear, setLookupYear] = useState(settings.year)
  const [lookupMake, setLookupMake] = useState(settings.make)
  const [lookupModel, setLookupModel] = useState(settings.model)
  const [vehicleId, setVehicleId] = useState('')
  const [mpgBasis, setMpgBasis] = useState<MpgBasis>('combined')

  const [years, setYears] = useState<{ text: string; value: string }[]>([])
  const [makes, setMakes] = useState<{ text: string; value: string }[]>([])
  const [models, setModels] = useState<{ text: string; value: string }[]>([])
  const [trims, setTrims] = useState<{ text: string; value: string }[]>([])
  const [cachedVehicle, setCachedVehicle] = useState<VehicleSpecs | null>(null)

  const [loading, setLoading] = useState(false)
  const [loadingMenu, setLoadingMenu] = useState(false)
  const [lookupError, setLookupError] = useState<string | null>(null)

  const menuRequestId = useRef(0)
  const detailsRequestId = useRef(0)

  const update = <K extends keyof VehicleSettings>(
    key: K,
    value: VehicleSettings[K],
  ) => {
    onChange({ ...settings, [key]: value })
  }

  const applyFromVehicle = useCallback(
    (vehicle: VehicleSpecs, basis: MpgBasis) => {
      const mpg = pickMpg(vehicle, basis)
      if (mpg <= 0) {
        setLookupError(
          'This vehicle has no gasoline MPG (e.g. full EV). Enter MPG manually.',
        )
        return
      }

      onChange({
        year: vehicle.year,
        make: vehicle.make,
        model: vehicle.model,
        trim: undefined,
        engineType: undefined,
        engineSizeLiters: undefined,
        cylinders: undefined,
        mpg: Math.round(mpg * 10) / 10,
        fuelType: mapFuelTypeToGrade(vehicle.fuelType),
        tankSizeGallons: vehicle.tankSizeGallons,
      })
      setLookupError(null)
    },
    [onChange],
  )

  useEffect(() => {
    fetchYears()
      .then((d) => setYears(d.items))
      .catch(() => setLookupError('Could not load vehicle years'))
  }, [])

  useEffect(() => {
    if (!lookupYear) {
      setMakes([])
      return
    }

    const requestId = ++menuRequestId.current
    setLoadingMenu(true)
    setLookupMake('')
    setLookupModel('')
    setVehicleId('')
    setCachedVehicle(null)

    fetchMakes(lookupYear)
      .then((d) => {
        if (requestId === menuRequestId.current) setMakes(d.items)
      })
      .catch(() => {
        if (requestId === menuRequestId.current) {
          setLookupError('Could not load makes')
        }
      })
      .finally(() => {
        if (requestId === menuRequestId.current) setLoadingMenu(false)
      })
  }, [lookupYear])

  useEffect(() => {
    if (!lookupYear || !lookupMake) {
      setModels([])
      return
    }

    const requestId = ++menuRequestId.current
    setLoadingMenu(true)
    setLookupModel('')
    setVehicleId('')
    setCachedVehicle(null)

    fetchModels(lookupYear, lookupMake)
      .then((d) => {
        if (requestId === menuRequestId.current) setModels(d.items)
      })
      .catch(() => {
        if (requestId === menuRequestId.current) {
          setLookupError('Could not load models')
        }
      })
      .finally(() => {
        if (requestId === menuRequestId.current) setLoadingMenu(false)
      })
  }, [lookupYear, lookupMake])

  useEffect(() => {
    if (!lookupYear || !lookupMake || !lookupModel) {
      setTrims([])
      return
    }

    const requestId = ++menuRequestId.current
    setLoadingMenu(true)
    setVehicleId('')
    setCachedVehicle(null)

    fetchOptions(lookupYear, lookupMake, lookupModel)
      .then((d) => {
        if (requestId === menuRequestId.current) setTrims(d.items)
      })
      .catch(() => {
        if (requestId === menuRequestId.current) {
          setLookupError('Could not load trims')
        }
      })
      .finally(() => {
        if (requestId === menuRequestId.current) setLoadingMenu(false)
      })
  }, [lookupYear, lookupMake, lookupModel])

  useEffect(() => {
    if (!vehicleId) return

    const requestId = ++detailsRequestId.current
    setLoading(true)
    setLookupError(null)

    fetchVehicleDetails(vehicleId)
      .then(({ vehicle }) => {
        if (requestId !== detailsRequestId.current) return
        setCachedVehicle(vehicle)
      })
      .catch(() => {
        if (requestId === detailsRequestId.current) {
          setLookupError('Could not load vehicle specs')
        }
      })
      .finally(() => {
        if (requestId === detailsRequestId.current) setLoading(false)
      })
  }, [vehicleId])

  useEffect(() => {
    if (!cachedVehicle || !vehicleId) return
    applyFromVehicle(cachedVehicle, mpgBasis)
  }, [mpgBasis, cachedVehicle, vehicleId, applyFromVehicle])

  return (
    <div className="space-y-6">
      <VinLookupSection settings={settings} onApply={onChange} />

      <div className="rounded-xl border border-border bg-highlight/60 p-4">
        <h3 className="text-sm font-semibold text-text">
          Look up by vehicle (EPA)
        </h3>
        <p className="mt-1 text-xs text-text-secondary">
          Or select year, make, model, and trim to auto-fill MPG and estimated
          tank size.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <select
            value={lookupYear}
            onChange={(e) => setLookupYear(e.target.value)}
            className="input-field"
            aria-label="Year"
          >
            <option value="">Year</option>
            {years.map((y) => (
              <option key={y.value} value={y.value}>
                {y.text}
              </option>
            ))}
          </select>

          <select
            value={lookupMake}
            onChange={(e) => setLookupMake(e.target.value)}
            disabled={!lookupYear || loadingMenu}
            className="input-field disabled:opacity-60"
            aria-label="Make"
          >
            <option value="">Make</option>
            {makes.map((m) => (
              <option key={m.value} value={m.value}>
                {m.text}
              </option>
            ))}
          </select>

          <select
            value={lookupModel}
            onChange={(e) => setLookupModel(e.target.value)}
            disabled={!lookupMake || loadingMenu}
            className="input-field disabled:opacity-60"
            aria-label="Model"
          >
            <option value="">Model</option>
            {models.map((m) => (
              <option key={m.value} value={m.value}>
                {m.text}
              </option>
            ))}
          </select>

          <select
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
            disabled={!lookupModel || loadingMenu}
            className="input-field disabled:opacity-60"
            aria-label="Trim / engine"
          >
            <option value="">Trim / engine</option>
            {trims.map((t) => (
              <option key={t.value} value={t.value}>
                {t.text}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-3">
          <span className="text-xs text-text-secondary">Use MPG:</span>
          {(['combined', 'city', 'highway'] as MpgBasis[]).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setMpgBasis(b)}
              disabled={!cachedVehicle || loading}
              className={`btn-preset px-2.5 py-1 text-xs capitalize disabled:opacity-50 ${
                mpgBasis === b ? 'btn-preset-active' : 'btn-preset-inactive'
              }`}
            >
              {b}
            </button>
          ))}
          {(loading || loadingMenu) && (
            <span className="text-xs text-text-secondary">
              {loading ? 'Loading specs…' : 'Loading options…'}
            </span>
          )}
        </div>

        {lookupError && (
          <p className="mt-2 text-xs text-error">{lookupError}</p>
        )}
      </div>

      <div className="space-y-4">
        {(settings.year || settings.make || settings.model) && (
          <div className="rounded-lg border border-border bg-card px-4 py-3 text-sm">
            <p className="font-semibold text-text">{vehicleDisplayName(settings)}</p>
            {(settings.trim || settings.engineType) && (
              <p className="mt-1 text-text-secondary">
                {[settings.trim, settings.engineType].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="MPG">
          <input
            type="number"
            min={1}
            step={0.1}
            value={settings.mpg || ''}
            onChange={(e) => update('mpg', Number(e.target.value) || 0)}
            className="input-field"
          />
        </Field>
        <Field label="Tank size (gallons)">
          <input
            type="number"
            min={1}
            step={0.1}
            value={settings.tankSizeGallons || ''}
            onChange={(e) =>
              update('tankSizeGallons', Number(e.target.value) || 0)
            }
            className="input-field"
          />
        </Field>
        <Field label="Fuel type" className="sm:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {FUEL_TYPES.map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => update('fuelType', grade)}
                className={`rounded-lg border px-4 py-3 text-left transition ${
                  settings.fuelType === grade
                    ? 'border-primary bg-primary text-white shadow-sm'
                    : 'border-border bg-card text-text hover:bg-highlight'
                }`}
              >
                <span className="block text-sm font-semibold">
                  {fuelLabel(grade)}
                </span>
                <span
                  className={`mt-0.5 block text-xs ${
                    settings.fuelType === grade
                      ? 'text-white/85'
                      : 'text-text-secondary'
                  }`}
                >
                  {fuelOctaneLabel(grade)}
                </span>
              </button>
            ))}
          </div>
        </Field>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  children,
  className = '',
}: {
  label: string
  children: React.ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <label className="label-text">{label}</label>
      {children}
    </div>
  )
}
