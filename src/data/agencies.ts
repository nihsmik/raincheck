export type Agency = {
  id: string
  name: string
  short: string
  model: string
  country: string
  weight: number
  /** historical skill shown as a reliability badge */
  skill: number
  bias: number
}

export const AGENCIES: Agency[] = [
  { id: 'ecmwf', name: 'ECMWF', short: 'ECMWF', model: 'IFS HRES', country: 'EU', weight: 0.24, skill: 0.91, bias: 0.0 },
  { id: 'noaa', name: 'NOAA / NWS', short: 'NOAA', model: 'GFS', country: 'US', weight: 0.20, skill: 0.86, bias: 0.03 },
  { id: 'ukmo', name: 'UK Met Office', short: 'UKMO', model: 'Unified Model', country: 'UK', weight: 0.18, skill: 0.88, bias: -0.02 },
  { id: 'jma', name: 'JMA', short: 'JMA', model: 'GSM', country: 'JP', weight: 0.14, skill: 0.84, bias: -0.01 },
  { id: 'dwd', name: 'DWD', short: 'DWD', model: 'ICON', country: 'DE', weight: 0.14, skill: 0.85, bias: 0.02 },
  { id: 'mf', name: 'Météo-France', short: 'MF', model: 'ARPEGE', country: 'FR', weight: 0.10, skill: 0.82, bias: 0.04 },
]
