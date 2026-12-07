export type Agency = {
  id: string
  name: string
  short: string
  model: string
  country: string
  /** Open-Meteo model id that carries this agency's forecast. */
  openMeteo: string
  /** Weight in the consensus (re-normalised over the agencies that have data). */
  weight: number
  /** Shown as a reliability badge. */
  skill: number
}

export const AGENCIES: Agency[] = [
  { id: 'ecmwf', name: 'ECMWF', short: 'ECMWF', model: 'IFS 0.25°', country: 'EU', openMeteo: 'ecmwf_ifs025', weight: 0.24, skill: 0.91 },
  { id: 'noaa', name: 'NOAA / NWS', short: 'NOAA', model: 'GFS', country: 'US', openMeteo: 'gfs_seamless', weight: 0.2, skill: 0.86 },
  { id: 'ukmo', name: 'UK Met Office', short: 'UKMO', model: 'Unified Model', country: 'UK', openMeteo: 'ukmo_seamless', weight: 0.18, skill: 0.88 },
  { id: 'jma', name: 'JMA', short: 'JMA', model: 'GSM', country: 'JP', openMeteo: 'jma_seamless', weight: 0.14, skill: 0.84 },
  { id: 'dwd', name: 'DWD', short: 'DWD', model: 'ICON', country: 'DE', openMeteo: 'icon_seamless', weight: 0.14, skill: 0.85 },
  { id: 'mf', name: 'Météo-France', short: 'MF', model: 'ARPEGE', country: 'FR', openMeteo: 'meteofrance_seamless', weight: 0.1, skill: 0.82 },
]
