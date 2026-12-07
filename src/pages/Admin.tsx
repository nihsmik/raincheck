import { fetchObservedHourly } from '@shared/forecast.ts'
import { ArrowRight, CloudRain, Coins, Gift, Megaphone, RefreshCw, Repeat, Sun, UserPlus, Zap } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Button, Card } from '../components/ui'
import { cityById } from '../data/cities'
import { fetchActiveBets, fetchMetrics, fetchRecentSettled, fetchUsers, fetchWithdrawals, grantCredit, processWithdrawal, settleBet, type AdminBet, type AdminWithdrawal, type Metrics } from '../lib/admin'
import { useQuery } from '../lib/api'
import { useAuth, type Profile } from '../lib/auth'
import { fmtCents, fmtDate, fmtUSD } from '../lib/format'
import { localToday, THRESHOLDS, WINDOWS, windowSum } from '../lib/pricing'

const TABS = ['Overview', 'Settle covers', 'Withdrawals', 'Users'] as const
type Tab = (typeof TABS)[number]

export function Admin() {
  const [tab, setTab] = useState<Tab>('Overview')
  const metrics = useQuery(fetchMetrics, [])
  const pendingW = metrics.data?.revenue.withdrawals_pending ?? 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Admin</h1>
          <p className="mt-1 text-sm text-muted">Settle covers from measured rainfall, review withdrawals, track the funnel.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={metrics.reload}><RefreshCw size={14} /> Refresh</Button>
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-border">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition ${tab === t ? 'border-green text-text' : 'border-transparent text-muted hover:text-text'}`}>
            {t}
            {t === 'Withdrawals' && pendingW > 0 && <span className="ml-1.5 rounded-full bg-amber px-1.5 text-[10px] font-bold text-black">{pendingW}</span>}
            {t === 'Settle covers' && (metrics.data?.revenue.bets_active ?? 0) > 0 && <span className="ml-1.5 rounded-full bg-surface-3 px-1.5 text-[10px] font-bold text-text-2">{metrics.data?.revenue.bets_active}</span>}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'Overview' && <Overview m={metrics.data} error={metrics.error} />}
        {tab === 'Settle covers' && <Settle onChange={metrics.reload} />}
        {tab === 'Withdrawals' && <Withdrawals onChange={metrics.reload} />}
        {tab === 'Users' && <Users onChange={metrics.reload} />}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Overview: AARRR
// ---------------------------------------------------------------------------

const pct = (n: number, d: number) => (d > 0 ? `${Math.round((n / d) * 100)}%` : '—')

function Overview({ m, error }: { m?: Metrics; error: string | null }) {
  if (error) return <Card className="p-6 text-sm text-rose">{error}</Card>
  if (!m) return <Card className="p-6 text-sm text-muted">Loading…</Card>
  const s = m.acquisition.signups
  const stages = [
    { key: 'A', name: 'Acquisition', icon: UserPlus, value: s, sub: `${m.acquisition.signups_7d} in the last 7 days`, rate: null as string | null, color: 'text-rain' },
    { key: 'A', name: 'Activation', icon: Zap, value: m.activation.activated, sub: 'placed a first cover', rate: pct(m.activation.activated, s), color: 'text-green' },
    { key: 'R', name: 'Retention', icon: Repeat, value: m.retention.repeat_bettors, sub: `${m.retention.multi_day_bettors} came back on another day`, rate: pct(m.retention.repeat_bettors, m.activation.activated), color: 'text-amber' },
    { key: 'R', name: 'Referral', icon: Gift, value: m.referral.referred_signups, sub: `${m.referral.referrers} referrers · ${m.referral.referral_copies} link copies`, rate: pct(m.referral.referred_signups, s), color: 'text-rose' },
    { key: 'R', name: 'Revenue', icon: Coins, value: m.revenue.deposit_clickers, sub: `${m.revenue.deposit_clicks} deposit clicks · intent to pay`, rate: pct(m.revenue.deposit_clickers, s), color: 'text-green' },
  ]
  const interest = Object.entries(m.interest).sort((a, b) => b[1] - a[1])

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-bold">AARRR funnel</h2>
          <span className="text-xs text-muted">excludes admin accounts</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {stages.map((st, i) => (
            <div key={st.name} className="relative rounded-xl border border-border bg-surface-2 p-4">
              <div className="flex items-center justify-between">
                <span className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider ${st.color}`}><st.icon size={13} /> {st.name}</span>
                <span className="text-lg font-black text-faint">{st.key}</span>
              </div>
              <div className="tnum mt-2 text-3xl font-extrabold">{st.value}</div>
              {st.rate && <div className="tnum text-xs font-semibold text-text-2">{st.rate} {i === 2 ? 'of activated' : 'of sign-ups'}</div>}
              <div className="mt-1 text-[11px] leading-snug text-muted">{st.sub}</div>
              {i < stages.length - 1 && <ArrowRight size={14} className="absolute -right-2.5 top-1/2 hidden -translate-y-1/2 text-faint lg:block" />}
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card className="p-5">
          <h2 className="mb-3 font-bold">Sign-ups and covers, last 14 days</h2>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={m.acquisition.daily.map((d) => ({ ...d, label: fmtDate(d.date, { month: 'short', day: 'numeric' }) }))} margin={{ top: 4, right: 4, bottom: 0, left: -24 }}>
                <CartesianGrid stroke="#1F2630" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#5B6575', fontSize: 11 }} axisLine={false} tickLine={false} minTickGap={20} />
                <YAxis allowDecimals={false} tick={{ fill: '#5B6575', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ background: '#181D28', border: '1px solid #2A3341', borderRadius: 10, fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="signups" name="Sign-ups" fill="#60A5FA" radius={[4, 4, 0, 0]} />
                <Bar dataKey="bets" name="Covers" fill="#22C55E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h2 className="mb-3 font-bold">Book</h2>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Kv k="Covers sold" v={String(m.revenue.bets_total)} />
              <Kv k="Awaiting settlement" v={String(m.revenue.bets_active)} />
              <Kv k="Total staked" v={fmtUSD(m.revenue.total_staked, 2)} />
              <Kv k="Paid out" v={fmtUSD(m.revenue.total_paid_out, 2)} />
              <Kv k="Pending withdrawals" v={`${m.revenue.withdrawals_pending} · ${fmtUSD(m.revenue.withdrawals_pending_amount, 2)}`} />
              <Kv k="Credit outstanding" v={fmtUSD(m.revenue.credit_outstanding, 2)} />
            </dl>
          </Card>
          <Card className="p-5">
            <h2 className="mb-1 flex items-center gap-2 font-bold"><Megaphone size={15} className="text-amber" /> Feature demand</h2>
            <p className="mb-3 text-xs text-muted">Clicks on features that aren't built yet.</p>
            {interest.length === 0 ? (
              <div className="text-sm text-muted">No clicks yet.</div>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {interest.map(([f, n]) => (
                  <li key={f} className="flex justify-between"><span className="text-text-2">{f.replace(/_/g, ' ')}</span><span className="tnum font-semibold">{n}</span></li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

function Kv({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2 p-2.5">
      <dt className="text-[11px] text-faint">{k}</dt>
      <dd className="tnum mt-0.5 font-bold">{v}</dd>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Settle
// ---------------------------------------------------------------------------

/** A cover is ready once its window has closed in the city's local time. */
function isReady(b: AdminBet) {
  const city = cityById(b.city_id)
  if (!city) return false
  const today = localToday(city.timezone)
  if (b.event_date < today) return true
  if (b.event_date > today) return false
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: city.timezone, hour: '2-digit', hourCycle: 'h23' }).format(new Date()))
  return WINDOWS[b.time_window].end <= hour
}

type Reading = { status: 'loading' } | { status: 'ok'; mm: number; hours: number } | { status: 'error'; message: string }

function Settle({ onChange }: { onChange: () => void }) {
  const active = useQuery(fetchActiveBets, [])
  const settled = useQuery(fetchRecentSettled, [])
  const [readings, setReadings] = useState<Record<string, Reading>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const ready = (active.data ?? []).filter(isReady)
  const upcoming = (active.data ?? []).filter((b) => !isReady(b))

  // Fetch measured rainfall once per city + date + window (again after a Retry clears it).
  useEffect(() => {
    for (const b of ready) {
      const key = `${b.city_id}|${b.event_date}|${b.time_window}`
      if (readings[key]) continue
      setReadings((r) => ({ ...r, [key]: { status: 'loading' } }))
      fetchObservedHourly(cityById(b.city_id)!, b.event_date)
        .then((hourly) => {
          const { mm, hours } = windowSum(hourly, b.time_window)
          setReadings((r) => ({ ...r, [key]: { status: 'ok', mm, hours } }))
        })
        .catch((e) => setReadings((r) => ({ ...r, [key]: { status: 'error', message: e instanceof Error ? e.message : 'failed' } })))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active.data, readings])

  const settle = async (b: AdminBet, won: boolean, mm: number | null) => {
    setBusy(b.id)
    setError(null)
    try {
      await settleBet(b.id, won, mm)
      active.reload()
      settled.reload()
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-8">
      {error && <Card className="border-rose/40 p-3 text-sm text-rose">{error}</Card>}
      <section>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-faint">Ready to settle ({ready.length})</h2>
        <p className="mb-3 text-xs text-muted">Window closed. Rainfall is Open-Meteo hourly precipitation at the station coordinates, summed over the cover's local window. You make the call.</p>
        <Card>
          {ready.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">{active.loading ? 'Loading…' : 'Nothing to settle right now.'}</div>
          ) : (
            <ul className="divide-y divide-border">
              {ready.map((b) => {
                const r = readings[`${b.city_id}|${b.event_date}|${b.time_window}`]
                const trigger = THRESHOLDS[b.threshold].mm
                const mm = r?.status === 'ok' ? r.mm : null
                const suggestWin = mm !== null && mm >= trigger
                return (
                  <li key={b.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] md:items-center">
                    <BetSummary b={b} />
                    <div className="text-sm">
                      {!r || r.status === 'loading' ? (
                        <span className="animate-pulse text-muted">Fetching rainfall…</span>
                      ) : r.status === 'error' ? (
                        <span className="text-rose">
                          Rainfall unavailable.{' '}
                          <button className="underline" onClick={() => setReadings((x) => { const n = { ...x }; delete n[`${b.city_id}|${b.event_date}|${b.time_window}`]; return n })}>Retry</button>
                        </span>
                      ) : (
                        <div>
                          <div className="flex items-center gap-2">
                            {suggestWin ? <CloudRain size={16} className="text-rain" /> : <Sun size={16} className="text-amber" />}
                            <span className="tnum text-lg font-extrabold">{r.mm.toFixed(1)} mm</span>
                            <span className="text-xs text-muted">vs ≥ {trigger} mm</span>
                          </div>
                          <div className="text-[11px] text-faint">{r.hours} hourly readings · suggests {suggestWin ? 'PAY OUT' : 'no payout'}</div>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant={suggestWin ? 'primary' : 'secondary'} disabled={busy === b.id} onClick={() => settle(b, true, mm)}>Pay {fmtUSD(b.payout, 2)}</Button>
                      <Button size="sm" variant={suggestWin || mm === null ? 'secondary' : 'primary'} disabled={busy === b.id} onClick={() => settle(b, false, mm)}>No rain</Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-faint">Upcoming ({upcoming.length})</h2>
        <Card>
          {upcoming.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">No open covers.</div>
          ) : (
            <ul className="divide-y divide-border">
              {upcoming.map((b) => (
                <li key={b.id} className="p-4"><BetSummary b={b} /></li>
              ))}
            </ul>
          )}
        </Card>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-faint">Recently settled</h2>
        <Card>
          {(settled.data ?? []).length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">None yet.</div>
          ) : (
            <ul className="divide-y divide-border">
              {settled.data!.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center gap-3 p-4">
                  <div className="min-w-0 flex-1"><BetSummary b={b} /></div>
                  <div className="text-right text-xs text-muted">{b.recorded_mm != null ? `${Number(b.recorded_mm).toFixed(1)} mm` : ''}</div>
                  <Badge tone={b.status === 'won' ? 'green' : 'neutral'}>{b.status === 'won' ? `Paid ${fmtUSD(b.payout, 2)}` : 'No payout'}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  )
}

function BetSummary({ b }: { b: AdminBet }) {
  const city = cityById(b.city_id)
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2">
        <span className="tnum text-xs font-bold text-faint">{b.code}</span>
        <span className="truncate font-semibold">{b.title}</span>
      </div>
      <div className="mt-0.5 text-xs text-muted">
        {city?.flag} {city?.name} · {fmtDate(b.event_date)} · {WINDOWS[b.time_window].label} {WINDOWS[b.time_window].hours} · ≥{THRESHOLDS[b.threshold].mm} mm
      </div>
      <div className="tnum mt-0.5 text-xs text-text-2">
        {b.owner?.email ?? '—'} · staked {fmtUSD(b.stake)} at {fmtCents(b.price)} → {fmtUSD(b.payout, 2)}
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Withdrawals
// ---------------------------------------------------------------------------

function Withdrawals({ onChange }: { onChange: () => void }) {
  const q = useQuery(fetchWithdrawals, [])
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const list = [...(q.data ?? [])].sort((a, b) => Number(b.status === 'pending') - Number(a.status === 'pending'))

  const act = async (w: AdminWithdrawal, approve: boolean) => {
    setBusy(w.id)
    setError(null)
    try {
      await processWithdrawal(w.id, approve, notes[w.id] ?? '')
      q.reload()
      onChange()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <p className="mb-3 text-xs text-muted">The amount is held from the user's balance when they request. Approve once you've sent it; reject returns it to their balance.</p>
      {error && <Card className="mb-3 border-rose/40 p-3 text-sm text-rose">{error}</Card>}
      <Card>
        {list.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted">{q.loading ? 'Loading…' : 'No withdrawal requests.'}</div>
        ) : (
          <ul className="divide-y divide-border">
            {list.map((w) => (
              <li key={w.id} className="grid gap-3 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <div className="tnum text-lg font-extrabold">{fmtUSD(w.amount, 2)}</div>
                  <div className="truncate text-xs text-muted">{w.owner?.email} · {new Date(w.created_at).toLocaleString()}</div>
                  <div className="truncate text-xs text-text-2">→ {w.destination}</div>
                </div>
                {w.status === 'pending' ? (
                  <>
                    <input
                      value={notes[w.id] ?? ''}
                      onChange={(e) => setNotes((n) => ({ ...n, [w.id]: e.target.value }))}
                      placeholder="Note to user (optional)"
                      className="h-10 rounded-lg border border-border bg-bg px-3 text-sm outline-none placeholder:text-faint focus:border-green/60"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" disabled={busy === w.id} onClick={() => act(w, true)}>Approve</Button>
                      <Button size="sm" variant="secondary" disabled={busy === w.id} onClick={() => act(w, false)}>Reject</Button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-xs text-muted">{w.admin_note ?? ''}</div>
                    <Badge tone={w.status === 'approved' ? 'green' : 'rose'} className="justify-self-start md:justify-self-end">{w.status}</Badge>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Users + manual grants
// ---------------------------------------------------------------------------

function Users({ onChange }: { onChange: () => void }) {
  const q = useQuery(fetchUsers, [])
  const { profile: me, refreshProfile } = useAuth()
  const [filter, setFilter] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const list = (q.data ?? []).filter((u) => u.email.toLowerCase().includes(filter.toLowerCase()))

  return (
    <div>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter by email" className="mb-3 h-10 w-full max-w-sm rounded-lg border border-border bg-surface px-3 text-sm outline-none placeholder:text-faint focus:border-border-strong" />
      <Card>
        {list.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted">{q.loading ? 'Loading…' : 'No users.'}</div>
        ) : (
          <ul className="divide-y divide-border">
            {list.map((u) => (
              <li key={u.id} className="p-4">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-semibold">{u.email}</span>
                      {u.is_admin && <Badge tone="amber">admin</Badge>}
                      {u.referred_by && <Badge tone="rose">referred</Badge>}
                    </div>
                    <div className="text-xs text-muted">joined {new Date(u.created_at).toLocaleDateString()} · code {u.referral_code}</div>
                  </div>
                  <div className="tnum font-bold">{fmtUSD(u.balance, 2)}</div>
                  <Button size="sm" variant="secondary" onClick={() => setOpen(open === u.id ? null : u.id)}>Grant credit</Button>
                </div>
                {open === u.id && (
                  <GrantForm
                    user={u}
                    onDone={() => {
                      setOpen(null)
                      q.reload()
                      onChange()
                      if (u.id === me?.id) refreshProfile()
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function GrantForm({ user, onDone }: { user: Profile; onDone: () => void }) {
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const n = Number(amount)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!n || busy) return
    setBusy(true)
    setError(null)
    try {
      await grantCredit(user.id, Math.round(n * 100) / 100, memo)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed')
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-surface-2 p-3">
      <Field>
        <span className="text-muted">$</span>
        <input autoFocus inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.-]/g, ''))} placeholder="10 or -5" className="tnum w-24 bg-transparent outline-none" />
      </Field>
      <Field>
        <input value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Reason (shown to user)" maxLength={120} className="w-56 bg-transparent outline-none" />
      </Field>
      <Button size="sm" type="submit" disabled={!n || busy}>{busy ? 'Saving…' : n < 0 ? `Deduct ${fmtUSD(-n, 2)}` : `Grant ${n ? fmtUSD(n, 2) : ''}`}</Button>
      {error && <span className="text-xs text-rose">{error}</span>}
    </form>
  )
}

function Field({ children }: { children: ReactNode }) {
  return <label className="flex h-9 items-center gap-1 rounded-md border border-border bg-bg px-2 text-sm focus-within:border-green/60">{children}</label>
}
