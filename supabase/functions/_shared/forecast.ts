// Open-Meteo client (free, no API key). One request returns hourly
// precipitation and precipitation probability from all six agency models.
import { AGENCIES } from './agencies.ts'
import type { City } from './cities.ts'

export type ModelSeries = { precip: (number | null)[]; pop: (number | null)[] }

export type CityForecast = {
  cityId: string
  fetchedAt: string
  /** Local wall-clock hours, 'YYYY-MM-DDTHH:MM', in the city's own timezone. */
  time: string[]
  /** Keyed by agency id. */
  models: Record<string, ModelSeries>
}

const FORECAST = 'https://api.open-meteo.com/v1/forecast'
/** Open-Meteo occasionally stalls; never wait on it forever. */
const TIMEOUT_MS = 12000

type OpenMeteoHourly = { time: string[] } & Record<string, (number | null)[] | string[]>
type OpenMeteoResponse = { hourly?: OpenMeteoHourly; error?: boolean; reason?: string }

export async function fetchForecasts(cities: City[], signal?: AbortSignal): Promise<Record<string, CityForecast>> {
  const params = new URLSearchParams({
    latitude: cities.map((c) => c.lat).join(','),
    longitude: cities.map((c) => c.lon).join(','),
    hourly: 'precipitation,precipitation_probability',
    models: AGENCIES.map((a) => a.openMeteo).join(','),
    forecast_days: '16',
    timezone: 'auto',
  })
  const res = await fetch(`${FORECAST}?${params}`, { signal: signal ?? AbortSignal.timeout(TIMEOUT_MS) })
  const json = (await res.json()) as OpenMeteoResponse | OpenMeteoResponse[]
  if (!res.ok || (!Array.isArray(json) && json.error)) {
    throw new Error(`Open-Meteo: ${(!Array.isArray(json) && json.reason) || res.status}`)
  }
  const list = Array.isArray(json) ? json : [json]
  const fetchedAt = new Date().toISOString()
  const out: Record<string, CityForecast> = {}
  list.forEach((loc, i) => {
    const city = cities[i]
    const h = loc.hourly
    if (!city || !h) return
    const models: Record<string, ModelSeries> = {}
    for (const a of AGENCIES) {
      models[a.id] = {
        precip: (h[`precipitation_${a.openMeteo}`] as (number | null)[] | undefined) ?? [],
        pop: (h[`precipitation_probability_${a.openMeteo}`] as (number | null)[] | undefined) ?? [],
      }
    }
    out[city.id] = { cityId: city.id, fetchedAt, time: h.time, models }
  })
  return out
}

/**
 * Hourly precipitation (mm) for one local date, for settlement.
 * Uses Open-Meteo's best-match model analysis (recent past is model-analysed,
 * observations feed in with a short lag), indexed by local hour 0..23.
 */
export async function fetchObservedHourly(city: City, date: string, signal?: AbortSignal): Promise<(number | null)[]> {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    hourly: 'precipitation',
    start_date: date,
    end_date: date,
    timezone: 'auto',
  })
  const res = await fetch(`${FORECAST}?${params}`, { signal: signal ?? AbortSignal.timeout(TIMEOUT_MS) })
  const json = (await res.json()) as OpenMeteoResponse
  if (!res.ok || json.error || !json.hourly) throw new Error(`Open-Meteo: ${json.reason ?? res.status}`)
  return json.hourly.precipitation as (number | null)[]
}
