import { Activity, BookOpen, CalendarDays, ChevronLeft, CloudRain, MapPin, Share2, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ChanceDisplay } from '../components/ChanceDisplay'
import { useEmailGate } from '../components/EmailGate'
import { ForecastSources } from '../components/ForecastSources'
import { PayoutPanel } from '../components/PayoutPanel'
import { ProbabilityChart } from '../components/ProbabilityChart'
import { RainScene } from '../components/RainScene'
import { Badge, Button, Card } from '../components/ui'
import { eventById, eventDate } from '../data/events'
import { fmtDate, fmtDateLong, fmtUSD } from '../lib/format'
import { computeQuote, spreadLabel, THRESHOLDS, WINDOWS } from '../lib/pricing'
import { seeded } from '../lib/rng'

const TABS = ['Forecast', 'Rules', 'Activity'] as const

export function CoverDetail() {
  const { id = '' } = useParams()
  const event = eventById(id)
  const navigate = useNavigate()
  const { gate } = useEmailGate()
  const [premium, setPremium] = useState(100)
  const [tab, setTab] = useState<(typeof TABS)[number]>('Forecast')
  const [range, setRange] = useState<'7D' | '14D'>('14D')

  const date = event ? eventDate(event) : ''
  const quote = useMemo(
    () => (event ? computeQuote({ cityId: event.cityId, date, threshold: event.threshold, window: event.window, premium }) : null),
    [event, date, premium],
  )

  if (!event || !quote) return <Navigate to="/404" replace />

  const spread = spreadLabel(quote.spread)
  const history = range === '7D' ? quote.history.slice(-7) : quote.history

  const buy = () =>
    gate({
      source: 'detail_buy',
      context: `${event.title} · ${fmtDate(date)} · ${fmtUSD(quote.premium)} → ${fmtUSD(quote.payout)}`,
      onContinue: () => navigate(`/checkout?city=${event.cityId}&date=${date}&t=${event.threshold}&w=${event.window}&p=${quote.premium}&title=${encodeURIComponent(event.title)}`),
    })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted hover:text-text">
        <ChevronLeft size={16} /> Explore
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="relative h-52 sm:h-60">
              <RainScene probability={quote.consensus} className="absolute inset-0" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(19,23,32,1)_0%,rgba(19,23,32,0.2)_60%)]" />
              <div className="absolute inset-x-0 bottom-0 p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <Badge tone="neutral">{event.category}</Badge>
                  <span className="inline-flex items-center gap-1"><MapPin size={12} />{quote.city.flag} {quote.city.venue}, {quote.city.name}</span>
                  <span className="inline-flex items-center gap-1"><CalendarDays size={12} />{fmtDateLong(date)}</span>
                  <span>{WINDOWS[event.window].label} · {WINDOWS[event.window].hours}</span>
                </div>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">{event.title}</h1>
              </div>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border p-5">
              <ChanceDisplay probability={quote.consensus} change={quote.change24h} size="xl" label={`chance of ≥ ${THRESHOLDS[event.threshold].mm} mm during the window`} />
              <div className="flex flex-col items-end gap-2">
                <Badge tone={spread.tone}>{spread.label}</Badge>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => gate({ source: 'detail_watch', title: 'Watchlists arrive at launch', body: 'Leave your email and we’ll ping you when this cover’s price moves.' })}>
                    <Star size={14} /> Watch
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => gate({ source: 'detail_share' })}>
                    <Share2 size={14} /> Share
                  </Button>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Chance of rain</h3>
              <div className="flex rounded-lg border border-border bg-surface-2 p-0.5">
                {(['7D', '14D'] as const).map((r) => (
                  <button key={r} onClick={() => setRange(r)} className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${range === r ? 'bg-surface-3 text-text' : 'text-muted hover:text-text'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <ProbabilityChart data={history} height={240} />
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <Stat label="14d low" value={`${Math.round(Math.min(...quote.history.map((h) => h.probability)) * 100)}%`} />
              <Stat label="14d high" value={`${Math.round(Math.max(...quote.history.map((h) => h.probability)) * 100)}%`} />
              <Stat label="Climatology" value={`${Math.round(quote.baseline * 100)}%`} hint="typical for this month" />
            </div>
          </Card>

          <Card>
            <div className="flex gap-1 border-b border-border px-3">
              {TABS.map((t) => (
                <button key={t} onClick={() => setTab(t)} className={`-mb-px border-b-2 px-3 py-3 text-sm font-semibold transition ${tab === t ? 'border-green text-text' : 'border-transparent text-muted hover:text-text'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="p-5">
              {tab === 'Forecast' && (
                <>
                  <p className="mb-2 text-xs text-muted">Each agency's probability that rainfall reaches {THRESHOLDS[event.threshold].mm} mm in the window. Weighted by historical skill into the consensus.</p>
                  <ForecastSources forecasts={quote.forecasts} consensus={quote.consensus} />
                </>
              )}
              {tab === 'Rules' && (
                <div className="space-y-4 text-sm leading-relaxed text-text-2">
                  <Rule icon={CloudRain} title="Pays out if">
                    The official station <span className="text-text">{quote.city.station}</span> records cumulative precipitation of <span className="text-text">{THRESHOLDS[event.threshold].mm} mm or more</span> between <span className="text-text">{WINDOWS[event.window].hours}</span> local time on <span className="text-text">{fmtDateLong(date)}</span>.
                  </Rule>
                  <Rule icon={BookOpen} title="Data source">
                    Hourly precipitation from the national meteorological service. If the primary station is offline, the nearest certified station within 15 km is used.
                  </Rule>
                  <Rule icon={Activity} title="Settlement">
                    Resolved automatically within 24 hours after the window closes. Payout is sent to your original payment method. No documentation required.
                  </Rule>
                  <Rule icon={CalendarDays} title="Purchase window">
                    Cover can be bought from 30 days to 48 hours before the event. Price is locked at purchase and never changes afterwards.
                  </Rule>
                </div>
              )}
              {tab === 'Activity' && <ActivityList seedKey={event.id} price={quote.price} />}
            </div>
          </Card>
        </div>

        <div className="lg:sticky lg:top-20 lg:self-start">
          <PayoutPanel quote={quote} onPremiumChange={setPremium} onBuy={buy} />
          <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-card border border-border bg-surface p-3">
              <div className="text-faint">Cover sold</div>
              <div className="tnum mt-0.5 text-base font-bold">{fmtUSD(event.covered)}</div>
            </div>
            <div className="rounded-card border border-border bg-surface p-3">
              <div className="text-faint">People covered</div>
              <div className="tnum mt-0.5 text-base font-bold">{event.buyers}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2 p-2.5">
      <div className="text-faint">{label}</div>
      <div className="tnum mt-0.5 text-sm font-bold">{value}</div>
      {hint && <div className="text-[10px] text-faint">{hint}</div>}
    </div>
  )
}

function Rule({ icon: Icon, title, children }: { icon: typeof CloudRain; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-2 text-green"><Icon size={15} /></span>
      <div>
        <div className="text-xs font-semibold uppercase tracking-wider text-faint">{title}</div>
        <p className="mt-0.5">{children}</p>
      </div>
    </div>
  )
}

function ActivityList({ seedKey, price }: { seedKey: string; price: number }) {
  const rows = useMemo(() => {
    const rnd = seeded(`${seedKey}-activity`)
    const names = ['Olivia M.', 'Kenji T.', 'Sofia R.', 'Daniel K.', 'Amara O.', 'Lucas B.', 'Hana S.', 'Mateo G.']
    return Array.from({ length: 8 }, (_, i) => {
      const premium = [25, 40, 50, 75, 100, 150, 200, 300][Math.floor(rnd() * 8)]
      const p = Math.max(0.06, price + (rnd() - 0.5) * 0.08 * (i + 1))
      return { name: names[Math.floor(rnd() * names.length)], premium, payout: premium / p, price: p, ago: Math.round(2 + rnd() * 50 * (i + 1)) }
    })
  }, [seedKey, price])
  return (
    <ul className="divide-y divide-border text-sm">
      {rows.map((r, i) => (
        <li key={i} className="flex items-center justify-between py-2.5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-3 text-xs font-bold text-text-2">{r.name[0]}</span>
            <div>
              <div className="font-medium">{r.name} <span className="text-muted">bought cover</span></div>
              <div className="text-xs text-faint">{r.ago < 60 ? `${r.ago}m ago` : `${Math.round(r.ago / 60)}h ago`} · at {Math.round(r.price * 100)}¢</div>
            </div>
          </div>
          <div className="text-right">
            <div className="tnum font-semibold">{fmtUSD(r.premium)}</div>
            <div className="tnum text-xs text-green">→ {fmtUSD(r.payout)}</div>
          </div>
        </li>
      ))}
    </ul>
  )
}
