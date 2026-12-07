import { ShieldCheck } from 'lucide-react'
import type { AgencyForecast } from '../lib/pricing'
import { fmtMm } from '../lib/format'

export function ForecastSources({ forecasts, consensus, compact = false }: { forecasts: AgencyForecast[]; consensus: number; compact?: boolean }) {
  const sorted = [...forecasts].sort((a, b) => Number(b.available) - Number(a.available) || b.agency.weight - a.agency.weight)
  return (
    <div className="divide-y divide-border">
      {sorted.map((f) => {
        const diff = f.probability - consensus
        return (
          <div key={f.agency.id} className={`${f.available ? '' : 'opacity-45'} grid items-center gap-3 ${compact ? 'grid-cols-[1fr_auto] py-2.5' : 'grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)_auto] py-3'}`}>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-surface-2 px-1 text-[10px] font-bold text-text-2">{f.agency.country}</span>
                <span className="truncate text-sm font-semibold">{f.agency.name}</span>
              </div>
              {!compact && (
                <div className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[11px] text-muted">
                  <span className="truncate">{f.agency.model}</span>
                  <span className="text-faint">·</span>
                  <span>{f.available ? 'live via Open-Meteo' : 'run doesn’t reach this date yet'}</span>
                  <span className="inline-flex items-center gap-0.5 text-green/80"><ShieldCheck size={11} />{Math.round(f.agency.skill * 100)}</span>
                </div>
              )}
            </div>
            {!compact && (
              <div className="relative h-2 overflow-hidden rounded-full bg-surface-3">
                {f.available && <div className="absolute inset-y-0 left-0 rounded-full bg-rain transition-all duration-700" style={{ width: `${f.probability * 100}%` }} />}
                <div className="absolute inset-y-0 w-px bg-text/60" style={{ left: `${consensus * 100}%` }} title="consensus" />
              </div>
            )}
            <div className="text-right">
              <div className="tnum text-sm font-bold">{f.available ? `${Math.round(f.probability * 100)}%` : '—'}</div>
              {f.available && (
                <div className={`tnum text-[11px] ${Math.abs(diff) < 0.03 ? 'text-faint' : diff > 0 ? 'text-rose/80' : 'text-green/80'}`}>
                  {compact ? fmtMm(f.expectedMm) : `${diff >= 0 ? '+' : ''}${Math.round(diff * 100)} vs consensus · ${fmtMm(f.expectedMm)}`}
                </div>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
