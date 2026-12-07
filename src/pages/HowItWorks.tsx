import { ArrowRight, CloudRain, Gauge, Layers, Scale, ShieldCheck, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card } from '../components/ui'
import { AGENCIES } from '../data/agencies'
import { CLIMO_BLEND, FEE, LOADING, MAX_LEAD_DAYS } from '../lib/pricing'

export function HowItWorks() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">Insurance, priced like a market.</h1>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-text-2">
          Traditional event insurance makes you prove a loss. Raincheck is parametric: a measurable trigger, a fixed payout, automatic settlement. The price is simply the probability.
        </p>
      </div>

      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {[
          { n: '01', icon: Layers, t: 'Six forecasts, one number', d: 'We pull hourly rain forecasts from ECMWF, NOAA, UK Met Office, JMA, DWD and Météo-France (live, via Open-Meteo), turn each into a chance for your window and threshold, and publish a weighted consensus.' },
          { n: '02', icon: Gauge, t: 'Probability becomes price', d: 'The price per $1 of cover is the consensus chance times a small margin. 32% chance of rain means about 41¢ per $1. You choose how much to pay.' },
          { n: '03', icon: ShieldCheck, t: 'The gauge settles it', d: 'After the day, measured rainfall at the station is compared against your threshold and window. Above it, the payout lands in your wallet within 24 hours.' },
        ].map((s) => (
          <Card key={s.n} className="p-5">
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-2 text-green"><s.icon size={18} /></span>
              <span className="tnum text-xs font-bold text-faint">{s.n}</span>
            </div>
            <h3 className="mt-4 font-semibold">{s.t}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
          </Card>
        ))}
      </div>

      <Card className="mt-10 overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="flex items-center gap-2 text-lg font-bold"><Scale size={18} className="text-green" /> The pricing formula</h2>
        </div>
        <div className="grid gap-6 p-5 md:grid-cols-2">
          <div>
            <div className="rounded-xl border border-border bg-bg p-4 font-mono text-sm leading-7 text-text-2">
              <div><span className="text-faint">pᵢ</span> = {1 - CLIMO_BLEND} × model(mmᵢ, popᵢ) + {CLIMO_BLEND} × climatology</div>
              <div><span className="text-faint">consensus</span> = Σ wᵢ · pᵢ</div>
              <div><span className="text-faint">spread</span> = max(pᵢ) − min(pᵢ)</div>
              <div><span className="text-faint">price</span> = consensus × {LOADING} × (1 + spread/2) + {FEE}</div>
              <div><span className="text-green">payout</span> = premium ÷ price</div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              The {LOADING}× loading funds the risk pool and reinsurance. The spread term charges a little more when agencies disagree, because disagreement is risk we can't diversify away. A floor of 6¢ and a cap of 92¢ keep extreme days priceable.
            </p>
          </div>
          <div>
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-faint">Agency weights (wᵢ)</div>
            <ul className="space-y-1.5">
              {AGENCIES.map((a) => (
                <li key={a.id} className="flex items-center gap-3 text-sm">
                  <span className="w-28 shrink-0 font-medium">{a.name}</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-3"><div className="h-full rounded-full bg-rain" style={{ width: `${a.weight * 100 * 3.5}%` }} /></div>
                  <span className="tnum w-10 text-right text-xs text-muted">{Math.round(a.weight * 100)}%</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs leading-relaxed text-muted">Weights are re-normalised over the agencies whose model run reaches your date. Shorter-range models (Météo-France, DWD, UK Met Office) drop out first; beyond every model's range the price falls back to the seasonal average.</p>
          </div>
        </div>
      </Card>

      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-semibold"><Zap size={16} className="text-amber" /> Why buy early?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {MAX_LEAD_DAYS} days out only the long-range models reach your date, so prices sit near the seasonal average. As the date approaches and models converge on rain, the price climbs. Lock in early and the price never moves against you.
          </p>
        </Card>
        <Card className="p-5">
          <h3 className="flex items-center gap-2 font-semibold"><CloudRain size={16} className="text-rain" /> Why a threshold and a window?</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            A drizzle at 6 am doesn't ruin a 3 pm ceremony. Choosing the hours that matter and a rainfall amount that would actually hurt keeps the cover cheap and the payout meaningful.
          </p>
        </Card>
      </div>

      <div className="mt-12 text-center">
        <Link to="/quote">
          <Button size="lg">Price your event <ArrowRight size={16} /></Button>
        </Link>
      </div>
    </div>
  )
}
