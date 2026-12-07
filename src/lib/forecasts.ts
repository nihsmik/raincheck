import { useSyncExternalStore } from 'react'
import { CITIES } from '@shared/cities.ts'
import { fetchForecasts, type CityForecast } from '@shared/forecast.ts'

/**
 * Live Open-Meteo forecasts for every city, fetched in one request on first
 * use and refreshed every 30 minutes. Pages read them synchronously and
 * re-render when they arrive; until then quotes fall back to climatology.
 */
type State = { status: 'idle' | 'loading' | 'ready' | 'error'; data: Record<string, CityForecast> | null; at: number }

const TTL = 30 * 60 * 1000
const CACHE_KEY = 'rc_forecasts_v1'
let state: State = { status: 'idle', data: null, at: 0 }
const listeners = new Set<() => void>()

function set(next: State) {
  state = next
  listeners.forEach((l) => l())
}

function readCache(): State | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const c = JSON.parse(raw) as { at: number; data: Record<string, CityForecast> }
    return Date.now() - c.at < TTL ? { status: 'ready', data: c.data, at: c.at } : null
  } catch {
    return null
  }
}

function load() {
  if (state.status === 'loading') return
  if (state.status === 'ready' && Date.now() - state.at < TTL) return
  const cached = state.status === 'idle' ? readCache() : null
  if (cached) {
    set(cached)
    return
  }
  set({ ...state, status: 'loading' })
  fetchForecasts(CITIES)
    .then((data) => {
      const at = Date.now()
      set({ status: 'ready', data, at })
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at, data }))
      } catch {
        /* storage full or blocked: fine, we just refetch next time */
      }
    })
    .catch((e) => {
      console.warn('[raincheck] forecast fetch failed', e)
      set({ status: 'error', data: state.data, at: Date.now() })
    })
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  load()
  return () => listeners.delete(cb)
}

export function useForecasts(): State {
  return useSyncExternalStore(subscribe, () => state, () => state)
}

/** undefined = still loading; null = unavailable (falls back to climatology). */
export function useCityForecast(cityId: string): CityForecast | null | undefined {
  const s = useForecasts()
  if (s.data) return s.data[cityId] ?? null
  return s.status === 'error' ? null : undefined
}
