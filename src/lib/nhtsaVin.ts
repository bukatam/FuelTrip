import type { FuelGrade } from '@/types'
import { mapFuelTypeToGrade } from '@/lib/fuelEconomy'

export interface VinDecodeResult {
  year: string
  make: string
  model: string
  trim: string
  engineType: string
  engineSizeLiters: string
  cylinders: string
  fuelType: FuelGrade
  fuelTypeRaw: string
  /** Set when a typo correction or NHTSA suggestion was used. */
  correctedVin?: string
}

interface NhtsaVinRow {
  ModelYear?: string
  Make?: string
  Model?: string
  Trim?: string
  Trim2?: string
  DisplacementL?: string
  EngineCylinders?: string
  FuelTypePrimary?: string
  EngineConfiguration?: string
  EngineModel?: string
  ErrorCode?: string
  ErrorText?: string
  SuggestedVIN?: string
  AdditionalErrorText?: string
}

const NHTSA_VIN_URL =
  'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues'

export function normalizeVin(vin: string): string {
  return vin.trim().toUpperCase().replace(/\s/g, '')
}

export function validateVinFormat(vin: string): string | null {
  const normalized = normalizeVin(vin)
  if (!normalized) return 'Please enter a VIN.'
  if (normalized.length !== 17) {
    return 'VIN must be exactly 17 characters.'
  }
  if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(normalized)) {
    return 'VIN contains invalid characters (I, O, and Q are not used).'
  }
  return null
}

/** Common VIN typos — e.g. JM**M**G misread as JM**1**G on Mazda VINs. */
export function suggestVinCorrections(vin: string): string[] {
  const suggestions = new Set<string>()

  if (vin.startsWith('JMM')) suggestions.add(`JM1${vin.slice(3)}`)
  if (vin.startsWith('JMI')) suggestions.add(`JM1${vin.slice(3)}`)
  if (vin.startsWith('JM3') === false && vin.startsWith('JMG')) {
    suggestions.add(`JM1${vin.slice(3)}`)
  }

  return [...suggestions].filter((s) => s !== vin)
}

function clean(value?: string): string {
  const v = value?.trim()
  if (!v || v.toLowerCase() === 'not applicable') return ''
  return v
}

function titleCase(value: string): string {
  if (!value) return ''
  return value
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

function buildEngineType(row: NhtsaVinRow): string {
  const parts = [
    clean(row.EngineConfiguration),
    clean(row.EngineModel),
  ].filter(Boolean)

  if (parts.length > 0) return parts.join(' ')

  const cyl = clean(row.EngineCylinders)
  const disp = clean(row.DisplacementL)
  if (cyl && disp) return `${disp}L ${cyl}-cylinder`
  if (disp) return `${disp}L`
  if (cyl) return `${cyl}-cylinder`
  return ''
}

function buildTrim(row: NhtsaVinRow): string {
  return clean(row.Trim) || clean(row.Trim2)
}

function hasCoreVehicleData(row: NhtsaVinRow): boolean {
  return Boolean(
    clean(row.ModelYear) && clean(row.Make) && clean(row.Model),
  )
}

export function parseNhtsaVinRow(
  row: NhtsaVinRow,
  correctedVin?: string,
): VinDecodeResult | null {
  if (!hasCoreVehicleData(row)) return null

  const fuelTypeRaw = clean(row.FuelTypePrimary)

  return {
    year: clean(row.ModelYear),
    make: titleCase(clean(row.Make)),
    model: clean(row.Model),
    trim: buildTrim(row),
    engineType: buildEngineType(row),
    engineSizeLiters: clean(row.DisplacementL),
    cylinders: clean(row.EngineCylinders),
    fuelType: fuelTypeRaw ? mapFuelTypeToGrade(fuelTypeRaw) : 'regular',
    fuelTypeRaw,
    correctedVin,
  }
}

function buildDecodeError(row: NhtsaVinRow, triedVins: string[]): string {
  const nhtsaText = clean(row.ErrorText)
  const parts: string[] = []

  if (nhtsaText && nhtsaText !== '0 - VIN decoded clean. Check Digit (9th position) is correct') {
    const short = nhtsaText
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 2)
      .join('. ')
    if (short) parts.push(short)
  }

  const suggested = clean(row.SuggestedVIN)
  if (suggested && !triedVins.includes(suggested)) {
    parts.push(`NHTSA suggests checking: ${suggested}`)
  }

  if (parts.length === 0) {
    parts.push('No vehicle data found for this VIN.')
  }

  if (
    nhtsaText.toLowerCase().includes('check digit') ||
    row.ErrorCode?.includes('1')
  ) {
    parts.push(
      'This often means a typo in the VIN — double-check characters like 1 vs M, 0 vs O, or 5 vs S.',
    )
  }

  return parts.join(' ')
}

async function fetchNhtsaRow(
  vin: string,
  modelYear?: string,
): Promise<NhtsaVinRow | null> {
  const params = new URLSearchParams({ format: 'json' })
  if (modelYear) params.set('modelyear', modelYear)

  const url = `${NHTSA_VIN_URL}/${encodeURIComponent(vin)}?${params}`
  const res = await fetch(url, {
    headers: { Accept: 'application/json' },
  })

  if (!res.ok) return null

  const data = (await res.json()) as { Results?: NhtsaVinRow[] }
  return data.Results?.[0] ?? null
}

export async function decodeVinFromNhtsa(
  vin: string,
  modelYear?: string,
): Promise<VinDecodeResult> {
  const normalized = normalizeVin(vin)
  const formatError = validateVinFormat(normalized)
  if (formatError) {
    throw new Error(formatError)
  }

  const triedVins: string[] = []
  let lastRow: NhtsaVinRow | null = null

  const candidates = [normalized, ...suggestVinCorrections(normalized)]

  for (const candidate of candidates) {
    lastRow = await fetchNhtsaRow(candidate, modelYear)
    if (!lastRow) continue

    triedVins.push(candidate)

    const parsed = parseNhtsaVinRow(
      lastRow,
      candidate !== normalized ? normalized : undefined,
    )
    if (parsed) {
      return {
        ...parsed,
        correctedVin:
          candidate !== normalized
            ? candidate
            : parsed.correctedVin,
      }
    }

    const suggested = clean(lastRow.SuggestedVIN)
    if (suggested && !triedVins.includes(suggested)) {
      triedVins.push(suggested)
      const suggestedRow = await fetchNhtsaRow(suggested, modelYear)
      if (suggestedRow) {
        const fromSuggested = parseNhtsaVinRow(suggestedRow, normalized)
        if (fromSuggested) {
          return { ...fromSuggested, correctedVin: suggested }
        }
        lastRow = suggestedRow
      }
    }
  }

  throw new Error(
    lastRow
      ? buildDecodeError(lastRow, triedVins)
      : 'Could not reach the VIN decoder. Please try again.',
  )
}

export function vinResultToVehicleSettings(
  decoded: VinDecodeResult,
  current: {
    mpg: number
    tankSizeGallons: number
  },
): import('@/types').VehicleSettings {
  return {
    year: decoded.year,
    make: decoded.make,
    model: decoded.model,
    trim: decoded.trim || undefined,
    engineType: decoded.engineType || undefined,
    engineSizeLiters: decoded.engineSizeLiters || undefined,
    cylinders: decoded.cylinders || undefined,
    fuelType: decoded.fuelType,
    mpg: current.mpg,
    tankSizeGallons: current.tankSizeGallons,
  }
}

export class VinLookupError extends Error {
  suggestedVin?: string

  constructor(message: string, suggestedVin?: string) {
    super(message)
    this.name = 'VinLookupError'
    this.suggestedVin = suggestedVin
  }
}
