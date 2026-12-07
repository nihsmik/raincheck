import { CalendarDays, CloudRain, Hourglass, Plus, Radio, Sun } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useComingSoon } from '../components/ComingSoon'
import { Badge, Button, Card } from '../components/ui'
import { cityById } from '../data/cities'
import { fetchMyBets, useQuery, type Bet } from '../lib/api'
import { useAuth } from '../lib/auth'
import { fmtDate, fmtUSD } from '../lib/format'
import { useCityForecast } from '../lib/forecasts'
import { computeQuote, daysBetween, localToday, THRESHOLDS, WINDOWS } from '../lib/pricing'

export function Dashboard() {
  const { profile } = useAuth()
  const userId = profile!.id
  const { data, loading } = useQuery(() => fetchMyBets(userId), [userId])
  const policies = data ?? []
  const { show } = useComingSoon()
  const active = policies.filter((p) => p.status === 'active')
  const past = policies.filter((p) => p.status !== 'active')
  const totalCover = active.reduce((s, p) => s + p.payout, 0)
  const totalPaid = policies.filter((p) => p.status === 'won').reduce((s, p) => s + p.payout, 0)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">My covers</h1>
          <p className="mt-1 text-sm text-muted">Live odds for every event you've covered.</p>
        </div>
        <Link to="/quote">
          <Button><Plus size={16} /> New cover</Button>
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Kpi label="Active covers" value={String(active.length)} />
        <Kpi label="Cover in force" value={fmtUSD(totalCover, 2)} tone="green" />
        <Kpi label="Paid out to date" value={fmtUSD(totalPaid, 2)} />
        <Kpi label="Wallet balance" value={fmtUSD(profile!.balance, 2)} />
      </div>

      <h2 className="mt-10 mb-3 text-sm font-semibold uppercase tracking-wider text-faint">Active</h2>
      {active.length === 0 ? (
        <Card className="p-10 text-center text-sm text-muted">{loading ? 'Loading…' : <>No active covers. <Link to="/quote" className="text-green hover:underline">Build one</Link> with your credit.</>}</Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {active.map((p) => (
            <ActivePolicy key={p.id} policy={p} onAlert={() => show({ feature: 'price_alerts', title: 'Price alerts are coming soon', body: 'Soon we will ping you when the chance of rain for your day moves.' })} />
          ))}
        </div>
      )}

      <h2 className="mt-10 mb-3 text-sm font-semibold uppercase tracking-wider text-faint">Settled</h2>
      <Card>
        {past.length === 0 && <div className="p-6 text-center text-sm text-muted">Settled covers show up here after the event day.</div>}
        <ul className="divide-y divide-border">
          {past.map((p) => {
            const city = cityById(p.city_id)!
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <span className={`flex h-10 w-10 items-center justify-center rounded-full ${p.status === 'won' ? 'bg-green-soft text-green' : 'bg-surface-3 text-muted'}`}>
                  {p.status === 'won' ? <CloudRain size={18} /> : <Sun size={18} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">{p.title}</div>
                  <div className="text-xs text-muted">{city.flag} {city.name} · {fmtDate(p.event_date)} · {p.recorded_mm != null ? `recorded ${Number(p.recorded_mm).toFixed(1)} mm` : 'settled'} (trigger {THRESHOLDS[p.threshold].mm} mm)</div>
                </div>
                <div className="text-right">
                  {p.status === 'won' ? (
                    <>
                      <div className="tnum font-bold text-green">+{fmtUSD(p.payout, 2)}</div>
                      <div className="text-xs text-muted">paid · premium {fmtUSD(p.stake)}</div>
                    </>
                  ) : (
                    <>
                      <div className="tnum font-bold text-text-2">No rain</div>
                      <div className="text-xs text-muted">premium {fmtUSD(p.stake)}</div>
                    </>
                  )}
                </div>
                <Badge tone={p.status === 'won' ? 'green' : 'neutral'}>{p.status === 'won' ? 'Paid out' : 'No payout'}</Badge>
              </li>
            )
          })}
        </ul>
      </Card>
    </div>
  )
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: 'green' }) {
  return (
    <Card className="p-4">
      <div className="text-xs text-muted">{label}</div>
      <div className={`tnum mt-1 text-2xl font-extrabold ${tone === 'green' ? 'text-green' : ''}`}>{value}</div>
    </Card>
  )
}

function ActivePolicy({ policy, onAlert }: { policy: Bet; onAlert: () => void }) {
  const city = cityById(policy.city_id)!
  const fc = useCityForecast(policy.city_id)
  const q = computeQuote({ cityId: policy.city_id, date: policy.event_date, threshold: policy.threshold, window: policy.time_window, premium: policy.stake }, fc)
  const days = daysBetween(localToday(city.timezone), policy.event_date)
  const awaiting = days < 0
  const nowPrice = q.price
  const delta = nowPrice - policy.price
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs text-muted">{city.flag} {city.venue}, {city.name}</div>
          <div className="mt-0.5 truncate text-lg font-bold">{policy.title}</div>
          <div className="mt-1 flex items-center gap-2 text-xs text-muted">
            <CalendarDays size={12} /> {fmtDate(policy.event_date, { weekday: 'long', month: 'short', day: 'numeric' })} · {WINDOWS[policy.time_window].label}
          </div>
        </div>
        {awaiting ? <Badge tone="amber"><Hourglass size={10} /> Settling</Badge> : <Badge tone="green"><Radio size={10} className="animate-pulse" /> Active</Badge>}
      </div>

      <div className="mt-5 flex items-end justify-between">
        <div>
          <div className="tnum text-4xl font-extrabold text-rain">{awaiting ? '—' : `${Math.round(q.consensus * 100)}%`}</div>
          <div className="text-xs text-muted">{awaiting ? 'checking the rain gauge' : days === 0 ? 'chance of rain · today' : `chance of rain now · ${days} day${days === 1 ? '' : 's'} to go`}</div>
        </div>
        <div className="text-right">
          <div className="tnum text-2xl font-extrabold text-green">{fmtUSD(policy.payout, 2)}</div>
          <div className="text-xs text-muted">payout · paid {fmtUSD(policy.stake)}</div>
        </div>
      </div>

      {!awaiting && <div className="mt-4 rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-muted">
        You locked <span className="tnum font-semibold text-text">{Math.round(policy.price * 100)}¢</span>. Same cover costs{' '}
        <span className={`tnum font-semibold ${delta > 0 ? 'text-rose' : 'text-green'}`}>{Math.round(nowPrice * 100)}¢</span> today
        {delta > 0.005 ? ' · you saved by buying early' : delta < -0.005 ? ' · forecast improved' : ''}.
      </div>}

      <div className="mt-3 flex gap-2">
        <Button variant="secondary" size="sm" onClick={onAlert}>Price alerts</Button>
        <Link to={`/quote?city=${policy.city_id}&date=${policy.event_date}&t=${policy.threshold}&w=${policy.time_window}&p=${policy.stake}`}>
          <Button variant="ghost" size="sm">Add more cover</Button>
        </Link>
      </div>
    </Card>
  )
}
