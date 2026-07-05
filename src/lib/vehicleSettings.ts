import type { VehicleSettings } from '@/types'

export const VEHICLE_SETTINGS_KEY = 'fueltrip-vehicle-settings'

export const DEFAULT_VEHICLE_SETTINGS: VehicleSettings = {
  year: '',
  make: '',
  model: '',
  mpg: 28,
  fuelType: 'regular',
  tankSizeGallons: 15,
}

export function loadVehicleSettings(): VehicleSettings {
  if (typeof window === 'undefined') return DEFAULT_VEHICLE_SETTINGS

  try {
    const raw = localStorage.getItem(VEHICLE_SETTINGS_KEY)
    if (!raw) return DEFAULT_VEHICLE_SETTINGS
    const parsed = JSON.parse(raw) as Partial<VehicleSettings>
    return { ...DEFAULT_VEHICLE_SETTINGS, ...parsed }
  } catch {
    return DEFAULT_VEHICLE_SETTINGS
  }
}

export function saveVehicleSettings(settings: VehicleSettings): void {
  if (typeof window === 'undefined') return
  localStorage.setItem(VEHICLE_SETTINGS_KEY, JSON.stringify(settings))
}

export function isVehicleConfigured(settings: VehicleSettings): boolean {
  return settings.tankSizeGallons > 0 && settings.mpg > 0
}
