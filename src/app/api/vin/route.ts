import { NextRequest, NextResponse } from 'next/server'
import {
  decodeVinFromNhtsa,
  normalizeVin,
  suggestVinCorrections,
  validateVinFormat,
} from '@/lib/nhtsaVin'

export async function GET(request: NextRequest) {
  const vin = request.nextUrl.searchParams.get('vin') ?? ''
  const modelYear = request.nextUrl.searchParams.get('modelyear') ?? undefined
  const normalized = normalizeVin(vin)
  const formatError = validateVinFormat(normalized)

  if (formatError) {
    return NextResponse.json({ error: formatError }, { status: 400 })
  }

  try {
    const vehicle = await decodeVinFromNhtsa(normalized, modelYear)
    return NextResponse.json({ vehicle })
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'VIN lookup failed. Please try again.'

    const corrections = suggestVinCorrections(normalized)
    return NextResponse.json(
      {
        error: message,
        suggestedVin: corrections[0],
      },
      { status: 502 },
    )
  }
}
