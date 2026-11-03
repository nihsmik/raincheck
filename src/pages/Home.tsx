import { ArrowRight, Bell, CalendarDays, CloudRain, MapPin, Search, ShieldCheck, Sparkles, Zap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CoverCard } from '../components/CoverCard'
import { useEmailGate } from '../components/EmailGate'
import { RainScene } from '../components/RainScene'
import { Button, Card, SectionTitle } from '../components/ui'
import { AGENCIES } from '../data/agencies'
import { CITIES } from '../data/cities'
import { CATEGORIES, FEATURED, type Category } from '../data/events'
import { addDays, toISODate, today } from '../lib/format'

export function Home() {
  const navigate = useNavigate()
  const { gate } = useEmailGate()
  const [cat, setCat] = useState<'All' | Category>('All')
  const [city, setCity] = useState('nyc')
  const [date, setDate] = useState(toISODate(addDays(today(), 14)))

  const list = useMemo(() => (cat === 'All' ? FEATURED : FEATURED.filter((e) => e.category === cat)), [cat])

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border">
        <RainScene probability={0.45} className="absolute inset-0 opacity-60" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(11,14,20,0.2),rgba(11,14,20,0.85)_70%,#0B0E14)]" />
        <div className="relative mx-auto max-w-7xl px-4 pb-14 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl text-center">
            <button
              type="button"
              onClick={() => gate({ source: 'hero_badge', title: 'Be first when we launch', body: 'Raincheck opens in 2027. Leave your email for early access and 20% off your first cover.' })}
              className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-green/30 bg-green-soft px-3 py-1 text-xs font-semibold text-green transition hover:bg-green/20"
            >
              <Sparkles size={13} /> Parametric rain cover · launching 2027 · get notified
            </button>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
              If it rains, <span className="text-green">you get paid.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-text-2 sm:text-lg">
              Cover your wedding, festival or any day you can't move indoors. Priced live from six forecast agencies. No claims, no adjusters: the rain gauge decides.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              navigate(`/quote?city=${city}&date=${date}`)
            }}
            className="mx-auto mt-9 flex max-w-2xl flex-col gap-2 rounded-2xl border border-border-strong bg-surface/90 p-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur sm:flex-row"
          >
            <label className="flex flex-1 items-center gap-2 rounded-xl bg-bg px-3">
              <MapPin size={16} className="text-faint" />
              <select value={city} onChange={(e) => setCity(e.target.value)} className="h-12 w-full bg-transparent text-sm font-medium text-text outline-none">
                {CITIES.map((c) => (
                  <option key={c.id} value={c.id} className="bg-surface">
                    {c.flag} {c.name}, {c.country}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-1 items-center gap-2 rounded-xl bg-bg px-3">
              <CalendarDays size={16} className="text-faint" />
              <input
                type="date"
                value={date}
                min={toISODate(addDays(today(), 2))}
                max={toISODate(addDays(today(), 30))}
                onChange={(e) => setDate(e.target.value)}
                className="h-12 w-full bg-transparent text-sm font-medium text-text outline-none"
              />
            </label>
            <Button type="submit" size="lg" className="sm:px-7">
              <Search size={16} /> Get a quote
            </Button>
          </form>

          <div className="mx-auto mt-8 grid max-w-2xl grid-cols-3 gap-3 text-center">
            {[
              { v: '$2.4M', l: 'cover sold in beta' },
              { v: '6', l: 'forecast agencies' },
              { v: '< 24h', l: 'automatic payout' },
            ].map((s) => (
              <div key={s.l}>
                <div className="tnum text-xl font-extrabold sm:text-2xl">{s.v}</div>
                <div className="text-xs text-muted">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Markets */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <SectionTitle
          title="Popular covers"
          subtitle="Live prices for events people are covering right now."
          action={
            <Link to="/quote" className="hidden items-center gap-1 text-sm font-semibold text-green hover:underline sm:inline-flex">
              Build your own <ArrowRight size={14} />
            </Link>
          }
        />
        <div className="mb-5 flex gap-1 overflow-x-auto border-b border-border">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-semibold transition ${cat === c ? 'border-green text-text' : 'border-transparent text-muted hover:text-text'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((e) => (
            <CoverCard key={e.id} event={e} />
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <SectionTitle title="How it works" subtitle="Insurance that behaves like a market: transparent odds, instant settlement." />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: MapPin, t: 'Pick a place and a day', d: 'Choose a city, an event date up to 30 days out, and the hours that matter. We show what six forecast agencies think.' },
            { icon: Zap, t: 'Choose what you pay', d: 'The price per $1 of cover is the consensus chance of rain, plus a small margin. Pay $100 at 38¢ and you hold $263 of cover.' },
            { icon: ShieldCheck, t: 'The gauge decides', d: 'If the official station records rain above your threshold during your window, the payout lands in your account. No claim form.' },
          ].map((s) => (
            <Card key={s.t} className="p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface-2 text-green">
                <s.icon size={18} />
              </div>
              <h3 className="font-semibold">{s.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{s.d}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Sources */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Card className="flex flex-col items-start gap-6 p-6 md:flex-row md:items-center">
          <div className="md:w-1/3">
            <div className="flex items-center gap-2 text-sm font-semibold text-rain"><CloudRain size={16} /> Forecast consensus</div>
            <h3 className="mt-2 text-xl font-bold tracking-tight">One forecast lies. Six rarely do.</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              We weight each agency by its historical skill and price from the blend. When they disagree, you see it, and the price says so.
            </p>
            <Button variant="secondary" size="sm" className="mt-4" onClick={() => gate({ source: 'home_sources_notify', title: 'Get launch updates', body: 'We’ll email you when Raincheck goes live and when we add new cities and forecast sources.' })}>
              <Bell size={14} /> Notify me at launch
            </Button>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3">
            {AGENCIES.map((a) => (
              <div key={a.id} className="flex items-center justify-between rounded-lg border border-border bg-surface-2 px-3 py-2.5">
                <div>
                  <div className="text-sm font-semibold">{a.name}</div>
                  <div className="text-[11px] text-muted">{a.model}</div>
                </div>
                <div className="tnum text-xs font-bold text-green">{Math.round(a.weight * 100)}%</div>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </div>
  )
}
