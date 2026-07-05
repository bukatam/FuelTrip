import type {
  FillUpInputs,
  FillUpResult,
  FillUpValidation,
  FuelGrade,
  TripCostResult,
  VehicleSettings,
} from '@/types'

export function validateFillUpInputs(
  inputs: FillUpInputs,
  vehicle: VehicleSettings,
): FillUpValidation {
  const errors: string[] = []

  if (inputs.currentFuelPercent < 0 || inputs.currentFuelPercent > 100) {
    errors.push('Current gas level must be between 0% and 100%.')
  }
  if (inputs.targetFuelPercent < 0 || inputs.targetFuelPercent > 100) {
    errors.push('Target gas level must be between 0% and 100%.')
  }
  if (inputs.targetFuelPercent <= inputs.currentFuelPercent) {
    errors.push('Target gas level must be greater than current gas level.')
  }
  if (inputs.gasPricePerGallon <= 0) {
    errors.push('Gas price must be greater than $0.')
  }
  if (vehicle.tankSizeGallons <= 0) {
    errors.push('Tank size must be greater than 0 — update it in Settings.')
  }

  return { valid: errors.length === 0, errors }
}

export function calculateFillUp(
  inputs: FillUpInputs,
  vehicle: VehicleSettings,
): FillUpResult {
  const { currentFuelPercent, targetFuelPercent, gasPricePerGallon } = inputs
  const { tankSizeGallons } = vehicle

  const gallonsNeeded =
    ((targetFuelPercent - currentFuelPercent) / 100) * tankSizeGallons
  const totalCost = gallonsNeeded * gasPricePerGallon
  const currentFuelInTank = tankSizeGallons * (currentFuelPercent / 100)
  const targetFuelInTank = tankSizeGallons * (targetFuelPercent / 100)

  return {
    gallonsNeeded,
    totalCost,
    currentFuelInTank,
    targetFuelInTank,
  }
}

export function calculateTripCost(
  tripDistanceMiles: number,
  gasPricePerGallon: number,
  vehicle: VehicleSettings,
  fuelPercent: number,
): TripCostResult | null {
  if (
    tripDistanceMiles <= 0 ||
    gasPricePerGallon <= 0 ||
    vehicle.mpg <= 0 ||
    vehicle.tankSizeGallons <= 0
  ) {
    return null
  }

  const fuelInTank = vehicle.tankSizeGallons * (fuelPercent / 100)
  const maxRangeMiles = fuelInTank * vehicle.mpg
  const gallonsNeeded = tripDistanceMiles / vehicle.mpg
  const feasible = gallonsNeeded <= fuelInTank + 1e-9
  const milesShort = Math.max(0, tripDistanceMiles - maxRangeMiles)
  const gallonsShort = Math.max(0, gallonsNeeded - fuelInTank)

  if (!feasible) {
    return {
      gallonsNeeded,
      totalCost: 0,
      rangeAfterTrip: 0,
      feasible: false,
      fuelInTank,
      maxRangeMiles,
      milesShort,
      gallonsShort,
    }
  }

  return {
    gallonsNeeded,
    totalCost: gallonsNeeded * gasPricePerGallon,
    rangeAfterTrip: maxRangeMiles - tripDistanceMiles,
    feasible: true,
    fuelInTank,
    maxRangeMiles,
    milesShort: 0,
    gallonsShort: 0,
  }
}

export function formatGallons(value: number): string {
  return `${value.toFixed(2)} gal`
}

export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`
}

export function formatMiles(value: number): string {
  return `${Math.round(value)} mi`
}

export function fuelLabel(grade: FuelGrade): string {
  const labels: Record<FuelGrade, string> = {
    regular: 'Regular',
    midgrade: 'Midgrade',
    premium: 'Premium',
    diesel: 'Diesel',
  }
  return labels[grade]
}

/** Typical US pump octane (AKI) — diesel is cetane-rated, not octane. */
export function fuelOctaneLabel(grade: FuelGrade): string {
  const octane: Record<FuelGrade, string> = {
    regular: '87 octane',
    midgrade: '89 octane',
    premium: '91–93 octane',
    diesel: 'Cetane-rated (not octane)',
  }
  return octane[grade]
}

export function fuelLabelWithOctane(grade: FuelGrade): string {
  return `${fuelLabel(grade)} (${fuelOctaneLabel(grade)})`
}

export function vehicleDisplayName(vehicle: VehicleSettings): string {
  const parts = [vehicle.year, vehicle.make, vehicle.model, vehicle.trim].filter(
    Boolean,
  )
  return parts.length > 0 ? parts.join(' ') : 'Your vehicle'
}
