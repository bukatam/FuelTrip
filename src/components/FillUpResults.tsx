'use client'

import type { FillUpResult, VehicleSettings } from '@/types'
import {
  formatGallons,
  formatPrice,
  fuelLabel,
  vehicleDisplayName,
} from '@/lib/calculations'

interface FillUpResultsProps {
  result: FillUpResult | null
  vehicle: VehicleSettings
  valid: boolean
}

export function FillUpResults({ result, vehicle, valid }: FillUpResultsProps) {
  if (!valid || !result) {
    return (
      <section className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
        <p className="text-sm text-text-secondary">
          Fix the inputs above to see your fill-up estimate.
        </p>
      </section>
    )
  }

  return (
    <section className="rounded-2xl border border-border bg-highlight p-6 shadow-sm">
      <h2 className="section-title">Fill-up estimate</h2>

      <p className="section-desc">
        Using{' '}
        <span className="font-medium text-text">
          {vehicleDisplayName(vehicle)}
        </span>
        {vehicle.mpg > 0 && (
          <>
            {' '}
            · {vehicle.mpg} MPG · {fuelLabel(vehicle.fuelType)} ·{' '}
            {vehicle.tankSizeGallons} gal tank
          </>
        )}
      </p>

      <dl className="mt-5 grid gap-4 sm:grid-cols-2">
        <SummaryItem
          label="Gallons needed"
          value={formatGallons(result.gallonsNeeded)}
          highlight
        />
        <SummaryItem
          label="Estimated total cost"
          value={formatPrice(result.totalCost)}
          highlight
        />
        <SummaryItem
          label="Current fuel in tank"
          value={formatGallons(result.currentFuelInTank)}
        />
        <SummaryItem
          label="Fuel at target level"
          value={formatGallons(result.targetFuelInTank)}
        />
      </dl>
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
      <dd className={highlight ? 'stat-value mt-1' : 'mt-1 text-xl font-semibold text-text'}>
        {value}
      </dd>
    </div>
  )
}
