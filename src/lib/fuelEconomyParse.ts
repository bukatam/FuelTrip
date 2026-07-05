export function parseMenuItems(xml: string): { text: string; value: string }[] {
  const items: { text: string; value: string }[] = []
  const re =
    /<menuItem>\s*<text>([^<]*)<\/text>\s*<value>([^<]*)<\/value>/g
  let match: RegExpExecArray | null
  while ((match = re.exec(xml)) !== null) {
    items.push({ text: match[1], value: match[2] })
  }
  return items
}

function tagValue(xml: string, tag: string): string {
  const re = new RegExp(`<${tag}>([^<]*)</${tag}>`)
  const m = xml.match(re)
  return m?.[1]?.trim() ?? ''
}

function tagNumber(xml: string, tag: string): number {
  const v = tagValue(xml, tag)
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

export interface VehicleSpecs {
  id: string
  year: string
  make: string
  model: string
  trim: string
  vehicleClass: string
  fuelType: string
  cityMpg: number
  highwayMpg: number
  combinedMpg: number
  tankSizeGallons: number
  tankSizeEstimated: boolean
}

export function parseVehicle(xml: string): VehicleSpecs | null {
  const id = tagValue(xml, 'id')
  if (!id) return null

  const vehicleClass = tagValue(xml, 'VClass')
  const trim = tagValue(xml, 'trany') || tagValue(xml, 'eng_dscr') || 'Base'

  return {
    id,
    year: tagValue(xml, 'year'),
    make: tagValue(xml, 'make'),
    model: tagValue(xml, 'model'),
    trim,
    vehicleClass,
    fuelType: tagValue(xml, 'fuelType') || tagValue(xml, 'fuelType1'),
    cityMpg: tagNumber(xml, 'city08') || tagNumber(xml, 'UCity'),
    highwayMpg: tagNumber(xml, 'highway08') || tagNumber(xml, 'UHighway'),
    combinedMpg: tagNumber(xml, 'comb08') || tagNumber(xml, 'comb08U'),
    tankSizeGallons: 0,
    tankSizeEstimated: true,
  }
}
