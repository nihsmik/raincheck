import { CheckCircle2, Lock, Plus, ShieldCheck, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useComingSoon } from '../components/ComingSoon'
import { ForecastStatus } from '../components/ForecastStatus'
import { Button, Card } from '../components/ui'
import { cityById } from '../data/cities'
import { placeBet, track } from '../lib/api'
import { useAuth } from '../lib/auth'
import { fmtCents, fmtDateLong, fmtUSD } from '../lib/format'
import { useCityForecast } from '../lib/forecasts'
import { computeQuote, isThreshold, isWindow, THRESHOLDS, WINDOWS } from '../lib/pricing'

export function Checkout() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { profile, refreshProfile } = useAuth()
  const { show } = useComingSoon()
  const [paying, setPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cityId = params.get('city') ?? ''
  const date = params.get('date') ?? ''
  const tParam = params.get('t')
  const wParam = params.get('w')
  const threshold = isThreshold(tParam) ? tParam : 'light'
  const window_ = isWindow(wParam) ? wParam : 'allday'
  const premium = Number(params.get('p')) || 10
  const title = params.get('title') ?? ''
  const fc = useCityForecast(cityId)

  const quote = useMemo(
    () => (cityById(cityId) && date ? computeQuote({ cityId, date, threshold, window: window_, premium }, fc) : null),
    [cityId, date, threshold, window_, premium, fc],
  )
  if (!quote || !profile) return <Navigate to="/quote" replace />

  const balance = profile.balance
  const short = quote.premium > balance
  const coverTitle = title || `Rain cover · ${quote.city.venue}`

  const pay = async () => {
    setPaying(true)
    setError(null)
    try {
      const bet = await placeBet({ cityId, date, threshold, window: window_, stake: quote.premium, title: coverTitle })
      await refreshProfile()
      navigate(`/confirmation/${bet.code}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not place the cover.')
      setPaying(false)
    }
  }

  const deposit = () => {
    track('deposit_click', { from: 'checkout', balance, needed: quote.premium })
    show({ feature: 'deposit', title: 'Deposits are coming soon', body: 'Card and bank top-ups open after the pilot. Lower the amount to fit your balance, or invite a friend: you both get $5 when they place a cover.' })
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-muted">Review your cover. The price is locked the moment you pay.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-faint">Your cover</h2>
          <div className="mt-3 text-lg font-bold">{coverTitle}</div>
          <div className="text-sm text-muted">{quote.city.flag} {quote.city.venue}, {quote.city.name}</div>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <Row k="Date" v={fmtDateLong(date)} />
            <Row k="Window" v={`${WINDOWS[window_].label} · ${WINDOWS[window_].hours}`} />
            <Row k="Trigger" v={`≥ ${THRESHOLDS[threshold].mm} mm at ${quote.city.station}`} />
            <Row k="Chance of rain" v={`${Math.round(quote.consensus * 100)}% consensus`} />
            <Row k="Price" v={`${fmtCents(quote.price)} per $1 of cover`} />
            <Row k="Settlement" v="Within 24h, into your wallet" />
          </dl>
          <div className="mt-3"><ForecastStatus fc={fc} source={quote.source} /></div>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider text-faint">Pay with</h2>
          <div className={`mt-3 flex items-center gap-3 rounded-xl border p-3 ${short ? 'border-rose/40 bg-rose-soft' : 'border-green/30 bg-green-soft'}`}>
            <span className="flex h-9 w-12 items-center justify-center rounded-md bg-surface-3"><Wallet size={18} className="text-text-2" /></span>
            <div className="text-sm">
              <div className="font-medium">Raincheck balance</div>
              <div className="tnum text-xs text-muted">{fmtUSD(balance, 2)} available</div>
            </div>
            {short ? (
              <Button size="sm" variant="secondary" className="ml-auto" onClick={deposit}><Plus size={14} /> Deposit</Button>
            ) : (
              <CheckCircle2 size={18} className="ml-auto text-green" />
            )}
          </div>
          {short && (
            <p className="mt-2 text-xs text-rose">
              You need {fmtUSD(quote.premium - balance, 2)} more.{' '}
              <Link to={`/quote?city=${cityId}&date=${date}&t=${threshold}&w=${window_}&p=${Math.max(1, Math.floor(balance))}`} className="font-semibold underline">
                Pay {fmtUSD(Math.max(1, Math.floor(balance)))} instead
              </Link>
            </p>
          )}
        </Card>

        <div className="md:sticky md:top-20 md:self-start">
          <Card className="p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">You pay</span>
              <span className="tnum text-2xl font-extrabold">{fmtUSD(quote.premium)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm text-muted">You get if it rains</span>
              <span className="tnum text-2xl font-extrabold text-green">{fmtUSD(quote.payout, 2)}</span>
            </div>
            <div className="mt-1 text-right text-xs text-green/80">{quote.multiplier.toFixed(1)}× your premium</div>
            <Button size="lg" className="mt-5 w-full" onClick={pay} disabled={paying || short || fc === undefined}>
              {paying ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#06240F]/30 border-t-[#06240F]" /> Locking price…
                </span>
              ) : (
                <>
                  <Lock size={15} /> Pay {fmtUSD(quote.premium)} from balance
                </>
              )}
            </Button>
            {error && <p className="mt-3 rounded-lg border border-rose/30 bg-rose-soft px-3 py-2 text-xs text-rose">{error}</p>}
            <ul className="mt-4 space-y-2 text-xs text-muted">
              <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-green" /> Price re-checked against the latest forecast and locked</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green" /> No claim forms, ever</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green" /> Virtual credit · course pilot</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-faint">{k}</dt>
      <dd className="mt-0.5 font-medium text-text">{v}</dd>
    </div>
  )
}
