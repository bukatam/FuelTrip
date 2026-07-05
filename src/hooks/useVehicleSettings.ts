'use client'

import { useCallback, useEffect, useState } from 'react'
import type { VehicleSettings } from '@/types'
import {
  DEFAULT_VEHICLE_SETTINGS,
  loadVehicleSettings,
  saveVehicleSettings,
} from '@/lib/vehicleSettings'

export function useVehicleSettings() {
  const [settings, setSettings] = useState<VehicleSettings>(DEFAULT_VEHICLE_SETTINGS)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    setSettings(loadVehicleSettings())
    setLoaded(true)
  }, [])

  const updateSettings = useCallback((next: VehicleSettings) => {
    setSettings(next)
    saveVehicleSettings(next)
  }, [])

  return { settings, updateSettings, loaded }
}
