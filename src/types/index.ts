export type FuelGrade = 'regular' | 'midgrade' | 'premium' | 'diesel'

export type TargetFillPreset = '50' | '75' | '100' | 'custom'

export interface VehicleSettings {
  year: string
  make: string
  model: string
  trim?: string
  engineType?: string
  engineSizeLiters?: string
  cylinders?: string
  mpg: number
  fuelType: FuelGrade
  tankSizeGallons: number
}

export interface FillUpInputs {
  currentFuelPercent: number
  targetFuelPercent: number
  gasPricePerGallon: number
}

export interface FillUpResult {
  gallonsNeeded: number
  totalCost: number
  currentFuelInTank: number
  targetFuelInTank: number
}

export interface TripCostResult {
  gallonsNeeded: number
  totalCost: number
  rangeAfterTrip: number
  feasible: boolean
  fuelInTank: number
  maxRangeMiles: number
  milesShort: number
  gallonsShort: number
}

export interface FillUpValidation {
  valid: boolean
  errors: string[]
}
