import type { CityForecast } from '@shared/forecast.ts'

/** Small 'Live · Open-Meteo · 3:42 PM' badge for forecast-driven numbers. */
export function ForecastStatus({ fc, source }: { fc: CityForecast | null | undefined; source: 'forecast' | 'climatology' }) {
  if (fc === undefined) return <span className="animate-pulse text-xs text-muted">Loading live forecast…</span>
  if (!fc) return <span className="text-xs text-amber">Live forecast unavailable · seasonal average</span>
  const at = new Date(fc.fetchedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted">
      <span className={`h-1.5 w-1.5 rounded-full ${source === 'forecast' ? 'animate-pulse bg-green' : 'bg-amber'}`} />
      {source === 'forecast' ? `Live · Open-Meteo · ${at}` : 'Beyond model range · seasonal average'}
    </span>
  )
}
