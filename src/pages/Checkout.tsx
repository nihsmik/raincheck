import { CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useEmailGate } from '../components/EmailGate'
import { Button, Card } from '../components/ui'
import { cityById } from '../data/cities'
import { fmtCents, fmtDateLong, fmtUSD } from '../lib/format'
import { addPolicy } from '../lib/policies'
import { computeQuote, THRESHOLDS, WINDOWS, type Threshold, type Window } from '../lib/pricing'

export function Checkout() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { gate } = useEmailGate()
  const [paying, setPaying] = useState(false)

  const cityId = params.get('city') ?? ''
  const date = params.get('date') ?? ''
  const threshold = (params.get('t') ?? 'light') as Threshold
  const window_ = (params.get('w') ?? 'allday') as Window
  const premium = Number(params.get('p')) || 100
  const title = params.get('title') ?? ''

  const quote = useMemo(() => (cityById(cityId) && date ? computeQuote({ cityId, date, threshold, window: window_, premium }) : null), [cityId, date, threshold, window_, premium])
  if (!quote) return <Navigate to="/quote" replace />

  const pay = () =>
    gate({
      source: 'checkout_pay',
      context: `${quote.city.name} · ${date} · ${fmtUSD(quote.premium)}`,
      onContinue: () => {
        setPaying(true)
        setTimeout(() => {
          const policy = addPolicy({
            cityId,
            title: title || `Rain cover · ${quote.city.venue}`,
            date,
            threshold,
            window: window_,
            premium: quote.premium,
            payout: quote.payout,
            price: quote.price,
          })
          navigate(`/confirmation/${policy.id}`)
        }, 1200)
      },
    })

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Checkout</h1>
      <p className="mt-1 text-sm text-muted">Review your cover. The price is locked the moment you pay.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-faint">Your cover</h2>
          <div className="mt-3 text-lg font-bold">{title || `Rain cover · ${quote.city.venue}`}</div>
          <div className="text-sm text-muted">{quote.city.flag} {quote.city.venue}, {quote.city.name}</div>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
            <Row k="Date" v={fmtDateLong(date)} />
            <Row k="Window" v={`${WINDOWS[window_].label} · ${WINDOWS[window_].hours}`} />
            <Row k="Trigger" v={`≥ ${THRESHOLDS[threshold].mm} mm at ${quote.city.station}`} />
            <Row k="Chance of rain" v={`${Math.round(quote.consensus * 100)}% consensus`} />
            <Row k="Price" v={`${fmtCents(quote.price)} per $1 of cover`} />
            <Row k="Settlement" v="Automatic, within 24h" />
          </dl>

          <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider text-faint">Payment</h2>
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-border bg-bg p-3">
            <span className="flex h-9 w-12 items-center justify-center rounded-md bg-surface-3"><CreditCard size={18} className="text-text-2" /></span>
            <div className="text-sm">
              <div className="font-medium">Card ending in 4242</div>
              <div className="text-xs text-muted">Payment opens at launch</div>
            </div>
            <span className="ml-auto text-xs text-faint">Demo</span>
          </div>
        </Card>

        <div className="md:sticky md:top-20 md:self-start">
          <Card className="p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-muted">You pay</span>
              <span className="tnum text-2xl font-extrabold">{fmtUSD(quote.premium)}</span>
            </div>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-sm text-muted">You get if it rains</span>
              <span className="tnum text-2xl font-extrabold text-green">{fmtUSD(quote.payout)}</span>
            </div>
            <div className="mt-1 text-right text-xs text-green/80">{quote.multiplier.toFixed(1)}× your premium</div>
            <Button size="lg" className="mt-5 w-full" onClick={pay} disabled={paying}>
              {paying ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#06240F]/30 border-t-[#06240F]" /> Locking price…
                </span>
              ) : (
                <>
                  <Lock size={15} /> Pay {fmtUSD(quote.premium)}
                </>
              )}
            </Button>
            <ul className="mt-4 space-y-2 text-xs text-muted">
              <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-green" /> Price locked at purchase</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green" /> No claim forms, ever</li>
              <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-green" /> Free cancellation within 24h</li>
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
