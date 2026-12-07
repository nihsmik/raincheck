import { Umbrella } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useComingSoon } from './ComingSoon'

export function Footer() {
  const { show } = useComingSoon()
  const g = (feature: string) => () => show({ feature, title: 'Not published yet', body: 'This page is still being written for the pilot.' })
  return (
    <footer className="mt-20 border-t border-border bg-bg-elev">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 font-extrabold">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-green text-[#06240F]">
              <Umbrella size={15} strokeWidth={2.5} />
            </span>
            Raincheck
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">
            Parametric rain cover for the days you can't move indoors. Priced from six forecast agencies, paid automatically from official station data.
          </p>
          <p className="mt-4 text-[11px] text-faint">
            Course pilot. Forecasts are live from Open-Meteo; balances are virtual credit with no cash value. Not an offer of insurance.
          </p>
        </div>
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">Product</div>
          <ul className="space-y-2 text-sm text-text-2">
            <li><Link to="/quote" className="hover:text-text">Get a quote</Link></li>
            <li><Link to="/how-it-works" className="hover:text-text">How it works</Link></li>
            <li><Link to="/how-it-works" className="hover:text-text">Pricing model</Link></li>
            <li><button onClick={g('api')} className="hover:text-text">API for event platforms</button></li>
          </ul>
        </div>
        <div>
          <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-faint">Company</div>
          <ul className="space-y-2 text-sm text-text-2">
            <li><button onClick={g('about')} className="hover:text-text">About</button></li>
            <li><button onClick={g('careers')} className="hover:text-text">Careers</button></li>
            <li><button onClick={g('press')} className="hover:text-text">Press</button></li>
            <li><button onClick={g('contact')} className="hover:text-text">Contact</button></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-faint sm:px-6">
          <span>© {new Date().getFullYear()} Raincheck. All rights reserved.</span>
          <div className="flex gap-4">
            <button onClick={g('terms')} className="hover:text-text-2">Terms</button>
            <button onClick={g('privacy')} className="hover:text-text-2">Privacy</button>
          </div>
        </div>
      </div>
    </footer>
  )
}
