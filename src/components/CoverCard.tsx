import { CalendarDays, MapPin, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { eventDate, type FeaturedEvent } from '../data/events'
import { useCityForecast } from '../lib/forecasts'
import { chanceTone, computeQuote, THRESHOLDS, WINDOWS } from '../lib/pricing'
import { fmtCents, fmtDate, fmtUSD } from '../lib/format'
import { Sparkline } from './Sparkline'
import { Badge, Card, toneText } from './ui'

const toneColor = { green: '#22C55E', amber: '#FBBF24', rose: '#FB7185', rain: '#60A5FA' } as const

export function CoverCard({ event }: { event: FeaturedEvent }) {
  const date = eventDate(event)
  const fc = useCityForecast(event.cityId)
  const q = computeQuote({ cityId: event.cityId, date, threshold: event.threshold, window: event.window, premium: 10 }, fc)
  const tone = chanceTone(q.consensus)
  const color = toneColor[tone]
  return (
    <Link to={`/cover/${event.id}`} className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-green/60 rounded-card">
      <Card hover className="flex h-full flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-muted">
              <span className="text-sm leading-none">{q.city.flag}</span>
              <MapPin size={12} />
              <span className="truncate">{q.city.venue}, {q.city.name}</span>
            </div>
            <h3 className="mt-1.5 line-clamp-2 text-[15px] font-semibold leading-snug text-text group-hover:text-white">{event.title}</h3>
          </div>
          <Badge tone="neutral" className="shrink-0">{event.category}</Badge>
        </div>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <div className={`tnum text-3xl font-extrabold tracking-tight ${toneText[tone]} ${fc === undefined ? 'animate-pulse opacity-60' : ''}`}>{Math.round(q.consensus * 100)}%</div>
            <div className="text-xs text-muted">chance of rain · ≥{THRESHOLDS[event.threshold].mm} mm</div>
          </div>
          <Sparkline values={q.outlook.map((h) => h.probability)} color={color} />
        </div>

        <div className="mt-4 flex items-center gap-3 text-xs text-muted">
          <span className="inline-flex items-center gap-1"><CalendarDays size={12} />{fmtDate(date)}</span>
          <span>{WINDOWS[event.window].label}</span>
          <span className="ml-auto inline-flex items-center gap-1"><Users size={12} />{event.buyers}</span>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <div className="text-xs text-muted">
            <span className="tnum font-semibold text-text">{fmtCents(q.price)}</span> per $1 · <span className="tnum">{fmtUSD(event.covered)}</span> covered
          </div>
          <span className="rounded-md bg-green-soft px-2.5 py-1 text-xs font-bold text-green transition group-hover:bg-green group-hover:text-[#06240F]">
            Cover {Math.round(q.multiplier * 10) / 10}×
          </span>
        </div>
      </Card>
    </Link>
  )
}
