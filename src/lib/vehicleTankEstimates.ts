/** EPA REST API does not include tank capacity — class-based estimates until a specs API is added. */
const TANK_BY_CLASS: Record<string, number> = {
  'Two Seaters': 14,
  'Subcompact Cars': 11.5,
  'Compact Cars': 13.5,
  'Midsize Cars': 15.5,
  'Large Cars': 18,
  'Small Station Wagons': 14,
  'Midsize Station Wagons': 16,
  'Small Pickup Trucks': 19,
  'Standard Pickup Trucks': 26,
  'Small SUVs': 16,
  'Standard SUVs': 22,
  'Minivan - 2WD': 20,
  'Minivan - 4WD': 20,
  'Vans, Passenger Type': 24,
  'Vans, Cargo Type': 26,
  'Special Purpose Vehicle': 18,
}

export function estimateTankGallons(vehicleClass: string): number {
  return TANK_BY_CLASS[vehicleClass] ?? 15
}
