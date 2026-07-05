import type { FuelGrade } from '@/types'
import type { VehicleSpecs } from '@/lib/fuelEconomyParse'

async function api<T>(params: Record<string, string>): Promise<T> {
  const qs = new URLSearchParams(params)
  const res = await fetch(`/api/vehicle?${qs}`)
  if (!res.ok) throw new Error('Failed to load vehicle data')
  return res.json() as Promise<T>
}

export function fetchYears() {
  return api<{ items: { text: string; value: string }[] }>({ action: 'years' })
}

export function fetchMakes(year: string) {
  return api<{ items: { text: string; value: string }[] }>({
    action: 'makes',
    year,
  })
}

export function fetchModels(year: string, make: string) {
  return api<{ items: { text: string; value: string }[] }>({
    action: 'models',
    year,
    make,
  })
}

export function fetchOptions(year: string, make: string, model: string) {
  return api<{ items: { text: string; value: string }[] }>({
    action: 'options',
    year,
    make,
    model,
  })
}

export function fetchVehicleDetails(id: string) {
  return api<{ vehicle: VehicleSpecs }>({ action: 'details', id })
}

export function mapFuelTypeToGrade(fuelType: string): FuelGrade {
  const t = fuelType.toLowerCase()
  if (t.includes('diesel')) return 'diesel'
  if (t.includes('premium')) return 'premium'
  if (t.includes('midgrade') || t.includes('mid')) return 'midgrade'
  return 'regular'
}

export type MpgBasis = 'combined' | 'city' | 'highway'

export function pickMpg(
  vehicle: VehicleSpecs,
  basis: MpgBasis = 'combined',
): number {
  switch (basis) {
    case 'city':
      return vehicle.cityMpg || vehicle.combinedMpg
    case 'highway':
      return vehicle.highwayMpg || vehicle.combinedMpg
    default:
      return vehicle.combinedMpg || vehicle.cityMpg || vehicle.highwayMpg
  }
}
