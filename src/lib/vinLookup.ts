import type { VinDecodeResult } from '@/lib/nhtsaVin'
import { VinLookupError } from '@/lib/nhtsaVin'

export async function lookupVin(
  vin: string,
  modelYear?: string,
): Promise<VinDecodeResult> {
  const params = new URLSearchParams({ vin })
  if (modelYear) params.set('modelyear', modelYear)

  const res = await fetch(`/api/vin?${params}`)

  const data = (await res.json()) as {
    vehicle?: VinDecodeResult
    error?: string
    suggestedVin?: string
  }

  if (!res.ok) {
    throw new VinLookupError(
      data.error ?? 'VIN lookup failed. Please try again.',
      data.suggestedVin,
    )
  }

  if (!data.vehicle) {
    throw new Error('No vehicle data found for this VIN.')
  }

  return data.vehicle
}
