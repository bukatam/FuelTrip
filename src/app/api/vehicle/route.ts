import { NextRequest, NextResponse } from 'next/server'
import { parseMenuItems, parseVehicle } from '@/lib/fuelEconomyParse'
import { estimateTankGallons } from '@/lib/vehicleTankEstimates'

const EPA = 'https://www.fueleconomy.gov/ws/rest'

async function fetchEpa(path: string) {
  const res = await fetch(`${EPA}${path}`, {
    next: { revalidate: 86400 },
  })
  if (!res.ok) throw new Error(`EPA API error: ${res.status}`)
  return res.text()
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const action = searchParams.get('action')

  try {
    if (action === 'years') {
      const xml = await fetchEpa('/vehicle/menu/year')
      return NextResponse.json({ items: parseMenuItems(xml) })
    }

    const year = searchParams.get('year')
    const make = searchParams.get('make')
    const model = searchParams.get('model')

    if (action === 'makes' && year) {
      const xml = await fetchEpa(
        `/vehicle/menu/make?year=${encodeURIComponent(year)}`,
      )
      return NextResponse.json({ items: parseMenuItems(xml) })
    }

    if (action === 'models' && year && make) {
      const xml = await fetchEpa(
        `/vehicle/menu/model?year=${encodeURIComponent(year)}&make=${encodeURIComponent(make)}`,
      )
      return NextResponse.json({ items: parseMenuItems(xml) })
    }

    if (action === 'options' && year && make && model) {
      const xml = await fetchEpa(
        `/vehicle/menu/options?year=${encodeURIComponent(year)}&make=${encodeURIComponent(make)}&model=${encodeURIComponent(model)}`,
      )
      return NextResponse.json({ items: parseMenuItems(xml) })
    }

    const id = searchParams.get('id')
    if (action === 'details' && id) {
      const xml = await fetchEpa(`/vehicle/${encodeURIComponent(id)}`)
      const specs = parseVehicle(xml)
      if (!specs) {
        return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 })
      }
      specs.tankSizeGallons = estimateTankGallons(specs.vehicleClass)
      return NextResponse.json({ vehicle: specs })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Request failed'
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
