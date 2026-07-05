'use client'

import type { TripCostResult, VehicleSettings } from '@/types'
import {
  formatGallons,
  formatMiles,
  formatPrice,
  vehicleDisplayName,
} from '@/lib/calculations'

interface TripCostSectionProps {
  tripDistanceMiles: number
  gasPricePerGallon: number
  targetFuelPercent: number
  onTripDistanceChange: (miles: number) => void
  result: TripCostResult | null
  vehicle: VehicleSettings
  expanded: boolean
  onToggle: () => void
}

export function TripCostSection({
  tripDistanceMiles,
  gasPricePerGallon,
  targetFuelPercent,
  onTripDistanceChange,
  result,
  vehicle,
  expanded,
  onToggle,
}: TripCostSectionProps) {
  const showResults =
    result &&
    result.feasible &&
    tripDistanceMiles > 0 &&
    gasPricePerGallon > 0

  const showInfeasible =
    result &&
    !result.feasible &&
    tripDistanceMiles > 0 &&
    vehicle.mpg > 0 &&
    vehicle.tankSizeGallons > 0

  return (
    <section className="card">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-6 py-4 text-left"
      >
        <div>
          <h2 className="section-title">Trip fuel cost (optional)</h2>
          <p className="section-desc">
            Estimate fuel cost for a trip using your saved MPG, target fill
            level, and gas price above.
          </p>
        </div>
        <span className="text-text-secondary">{expanded ? '▲' : '▼'}</span>
      </button>

      {expanded && (
        <div className="border-t border-border px-6 pb-6">
          <div className="mt-4">
            <label className="label-text">Trip distance (miles)</label>
            <input
              type="number"
              min={1}
              value={tripDistanceMiles || ''}
              onChange={(e) =>
                onTripDistanceChange(Number(e.target.value) || 0)
              }
              className="input-field max-w-xs"
            />
          </div>

          {showInfeasible && (
            <div className="error-box mt-4" role="alert">
              <p className="font-medium">Trip not possible with your fuel level</p>
              <p className="mt-1">
                At a {targetFuelPercent}% fill ({formatGallons(result.fuelInTank)}{' '}
                in tank), your max range is about{' '}
                {formatMiles(result.maxRangeMiles)} — but this trip is{' '}
                {formatMiles(tripDistanceMiles)}.
              </p>
              <p className="mt-2">
                You&apos;re short by about {formatMiles(result.milesShort)} (
                {formatGallons(result.gallonsShort)} more fuel needed). Raise your
                target fill level or shorten the trip to calculate cost.
              </p>
            </div>
          )}

          {showResults && (
            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              <SummaryItem
                label="Fuel for trip"
                value={formatGallons(result.gallonsNeeded)}
              />
              <SummaryItem
                label="Trip fuel cost"
                value={formatPrice(result.totalCost)}
                highlight
              />
              <SummaryItem
                label="Range left after trip"
                value={formatMiles(result.rangeAfterTrip)}
              />
            </dl>
          )}

          {tripDistanceMiles > 0 && vehicle.mpg <= 0 && (
            <p className="mt-4 text-sm text-error">
              Set a valid MPG in Settings to calculate trip cost.
            </p>
          )}

          {tripDistanceMiles > 0 && vehicle.tankSizeGallons <= 0 && (
            <p className="mt-4 text-sm text-error">
              Set a valid tank size in Settings to check trip range.
            </p>
          )}

          {showResults && (
            <p className="mt-3 text-xs text-text-secondary">
              Based on {vehicleDisplayName(vehicle)} at {vehicle.mpg} MPG,{' '}
              {targetFuelPercent}% tank ({formatGallons(result.fuelInTank)}), and{' '}
              {formatPrice(gasPricePerGallon)}/gal.
            </p>
          )}
        </div>
      )}
    </section>
  )
}

function SummaryItem({
  label,
  value,
  highlight,
}: {
  label: string
  value: string
  highlight?: boolean
}) {
  return (
    <div className="rounded-xl border border-border/60 bg-card px-4 py-4 shadow-sm">
      <dt className="text-xs font-semibold uppercase tracking-wide text-text-secondary">
        {label}
      </dt>
      <dd
        className={
          highlight ? 'stat-value mt-1' : 'mt-1 text-lg font-semibold text-text'
        }
      >
        {value}
      </dd>
    </div>
  )
}
