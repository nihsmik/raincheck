import { CalendarDays, ChevronDown, CloudRain, MapPin } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ChanceDisplay } from '../components/ChanceDisplay'
import { useEmailGate } from '../components/EmailGate'
import { ForecastSources } from '../components/ForecastSources'
import { PayoutPanel } from '../components/PayoutPanel'
import { ProbabilityChart } from '../components/ProbabilityChart'
import { RainScene } from '../components/RainScene'
import { Badge, Card, Chip } from '../components/ui'
import { CITIES, cityById } from '../data/cities'
import { addDays, fmtDate, fmtUSD, toISODate, today } from '../lib/format'
import { computeQuote, spreadLabel, THRESHOLDS, WINDOWS, type Threshold, type Window } from '../lib/pricing'

export function Quote() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const { gate } = useEmailGate()

  const minDate = toISODate(addDays(today(), 2))
  const maxDate = toISODate(addDays(today(), 30))

  const cityId = cityById(params.get('city') ?? '')?.id ?? 'nyc'
  const date = params.get('date') && params.get('date')! >= minDate && params.get('date')! <= maxDate ? params.get('date')! : toISODate(addDays(today(), 14))
  const threshold = (['light', 'moderate', 'heavy'].includes(params.get('t') ?? '') ? params.get('t') : 'light') as Threshold
  const window_ = (['allday', 'morning', 'afternoon', 'evening'].includes(params.get('w') ?? '') ? params.get('w') : 'allday') as Window
  const premium = Number(params.get('p')) || 100

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    Object.entries(patch).forEach(([k, v]) => next.set(k, v))
    setParams(next, { replace: true })
  }

  const quote = useMemo(() => computeQuote({ cityId, date, threshold, window: window_, premium }), [cityId, date, threshold, window_, premium])
  const spread = spreadLabel(quote.spread)

  const buy = () => {
    const ctx = `${quote.city.name} · ${fmtDate(date)} · ${fmtUSD(quote.premium)} → ${fmtUSD(quote.payout)}`
    gate({
      source: 'quote_buy',
      context: ctx,
      onContinue: () => navigate(`/checkout?city=${cityId}&date=${date}&t=${threshold}&w=${window_}&p=${quote.premium}`),
    })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Build your cover</h1>
        <p className="mt-1 text-sm text-muted">Change anything. The price and payout update instantly.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Left: form + forecast */}
        <div className="space-y-6">
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Where" icon={<MapPin size={14} />}>
                <CitySelect value={cityId} onChange={(v) => set({ city: v })} />
              </Field>
              <Field label="When" icon={<CalendarDays size={14} />}>
                <input
                  type="date"
                  value={date}
                  min={minDate}
                  max={maxDate}
                  onChange={(e) => e.target.value && set({ date: e.target.value })}
                  className="h-12 w-full rounded-xl border border-border bg-bg px-3 text-sm font-medium text-text outline-none transition focus:border-green/60"
                />
                <div className="mt-1 text-[11px] text-faint">2 to 30 days ahead · {quote.leadDays} days from now</div>
              </Field>
            </div>

            <div className="mt-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Hours that matter</div>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(WINDOWS) as Window[]).map((w) => (
                  <Chip key={w} active={window_ === w} onClick={() => set({ w })}>
                    {WINDOWS[w].label} <span className="ml-1 font-normal text-faint">{WINDOWS[w].hours}</span>
                  </Chip>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Pays out when rainfall reaches</div>
              <div className="grid grid-cols-3 gap-2">
                {(Object.keys(THRESHOLDS) as Threshold[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set({ t })}
                    className={`rounded-xl border p-3 text-left transition ${threshold === t ? 'border-green/50 bg-green-soft' : 'border-border bg-surface-2 hover:border-border-strong'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-semibold ${threshold === t ? 'text-green' : 'text-text'}`}>{THRESHOLDS[t].label}</span>
                      <CloudRain size={14} className={threshold === t ? 'text-green' : 'text-faint'} />
                    </div>
                    <div className="tnum mt-1 text-lg font-extrabold">≥ {THRESHOLDS[t].mm} mm</div>
                    <div className="text-[11px] text-muted">{THRESHOLDS[t].hint}</div>
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="relative h-44">
              <RainScene probability={quote.consensus} className="absolute inset-0" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
                <ChanceDisplay probability={quote.consensus} change={quote.change24h} size="xl" label={`chance of ≥ ${THRESHOLDS[threshold].mm} mm · ${WINDOWS[window_].label.toLowerCase()}`} />
                <div className="hidden text-right sm:block">
                  <Badge tone={spread.tone}>{spread.label}</Badge>
                  <div className="mt-1.5 text-xs text-muted">
                    {quote.city.flag} {quote.city.venue} · {fmtDate(date, { weekday: 'long', month: 'short', day: 'numeric' })}
                  </div>
                </div>
              </div>
            </div>
            <div className="border-t border-border p-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">Chance of rain, last 14 days</h3>
                <span className="text-xs text-muted">consensus of 6 agencies</span>
              </div>
              <ProbabilityChart data={quote.history} height={200} />
            </div>
            <div className="border-t border-border p-5">
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-sm font-semibold">What each agency says</h3>
                <span className="text-xs text-muted">bar = probability · tick = consensus</span>
              </div>
              <ForecastSources forecasts={quote.forecasts} consensus={quote.consensus} />
            </div>
          </Card>
        </div>

        {/* Right: payout */}
        <div className="lg:sticky lg:top-20 lg:self-start">
          <PayoutPanel quote={quote} onPremiumChange={(v) => set({ p: String(v) })} onBuy={buy} />
          <div className="mt-3 rounded-card border border-border bg-surface p-4 text-xs leading-relaxed text-muted">
            <div className="mb-1 font-semibold text-text-2">Resolution</div>
            Pays {fmtUSD(quote.payout)} if <span className="text-text">{quote.city.station}</span> records ≥ {THRESHOLDS[threshold].mm} mm between {WINDOWS[window_].hours} local time on {fmtDate(date, { month: 'long', day: 'numeric', year: 'numeric' })}. Settled within 24 hours of the window closing.
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-faint">
        {icon} {label}
      </div>
      {children}
    </div>
  )
}

function CitySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const ref = useRef<HTMLDivElement>(null)
  const current = CITIES.find((c) => c.id === value)!
  const filtered = CITIES.filter((c) => `${c.name} ${c.country}`.toLowerCase().includes(q.toLowerCase()))

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [])

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-12 w-full items-center gap-2 rounded-xl border border-border bg-bg px-3 text-left text-sm font-medium transition hover:border-border-strong"
      >
        <span className="text-lg leading-none">{current.flag}</span>
        <span className="flex-1 truncate">
          {current.name} <span className="text-muted">· {current.venue}</span>
        </span>
        <ChevronDown size={16} className={`text-faint transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-border-strong bg-surface-2 shadow-[0_24px_48px_-16px_rgba(0,0,0,0.8)]">
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search cities"
            className="h-11 w-full border-b border-border bg-transparent px-3 text-sm outline-none placeholder:text-faint"
          />
          <ul className="max-h-72 overflow-y-auto py-1">
            {filtered.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(c.id)
                    setOpen(false)
                    setQ('')
                  }}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition hover:bg-surface-3 ${c.id === value ? 'text-green' : 'text-text'}`}
                >
                  <span className="text-lg leading-none">{c.flag}</span>
                  <span className="flex-1">
                    <span className="font-medium">{c.name}</span>
                    <span className="text-muted"> · {c.country}</span>
                  </span>
                  <span className="text-xs text-faint">{c.venue}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No cities match. We're adding more at launch.</li>}
          </ul>
        </div>
      )}
    </div>
  )
}
