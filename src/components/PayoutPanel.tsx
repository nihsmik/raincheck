import { motion } from 'framer-motion'
import { ArrowDown, CloudRain, Info, Lock } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'
import { fmtCents, fmtUSD } from '../lib/format'
import { MAX_PREMIUM, MIN_PREMIUM, type Quote } from '../lib/pricing'
import { Button } from './ui'

const QUICK = [2, 5, 10, 25, 50]

/** The core interaction: type what you pay, watch what you get back. */
export function PayoutPanel({ quote, onPremiumChange, onBuy, ctaLabel, balance }: { quote: Quote; onPremiumChange: (v: number) => void; onBuy: () => void; ctaLabel?: string; balance?: number | null }) {
  const payout = useAnimatedNumber(quote.payout, 700)
  const multiplier = useAnimatedNumber(quote.multiplier, 700)
  const [text, setText] = useState(String(quote.premium))
  const [bump, setBump] = useState(0)
  const prevPayout = useRef(quote.payout)

  useEffect(() => {
    setText(String(quote.premium))
  }, [quote.premium])

  useEffect(() => {
    if (prevPayout.current !== quote.payout) {
      prevPayout.current = quote.payout
      setBump((b) => b + 1)
    }
  }, [quote.payout])

  const commit = (raw: string) => {
    const n = Number(raw.replace(/[^0-9.]/g, ''))
    if (!Number.isFinite(n)) return
    onPremiumChange(Math.min(MAX_PREMIUM, Math.max(MIN_PREMIUM, Math.round(n))))
  }

  const sliderMax = 100
  const pct = Math.min(100, ((quote.premium - MIN_PREMIUM) / (sliderMax - MIN_PREMIUM)) * 100)
  const payoutBar = Math.min(100, (quote.payout / Math.max(quote.payout, quote.premium * 4)) * 100)
  const premiumBar = Math.max(4, (quote.premium / Math.max(quote.payout, quote.premium * 4)) * 100)

  return (
    <div className="rounded-card border border-border bg-surface shadow-card">
      <div className="p-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-faint">You pay</label>
          {balance != null && <span className="tnum text-xs text-muted">Balance {fmtUSD(balance, 2)}</span>}
        </div>
        <div className="mt-2 flex items-center rounded-xl border border-border bg-bg px-4 transition focus-within:border-green/60 focus-within:ring-2 focus-within:ring-green/20">
          <span className="text-2xl font-bold text-muted">$</span>
          <input
            inputMode="numeric"
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              const n = Number(e.target.value)
              if (Number.isFinite(n) && n >= MIN_PREMIUM && n <= MAX_PREMIUM) onPremiumChange(Math.round(n))
            }}
            onBlur={() => commit(text)}
            onKeyDown={(e) => e.key === 'Enter' && commit(text)}
            className="tnum h-14 w-full bg-transparent pl-1 text-3xl font-extrabold tracking-tight text-text outline-none"
            aria-label="Premium amount in US dollars"
          />
          <span className="text-xs font-semibold text-faint">USD</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK.map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => onPremiumChange(v)}
              className={`tnum h-8 rounded-md border px-2.5 text-xs font-semibold transition ${quote.premium === v ? 'border-green/50 bg-green-soft text-green' : 'border-border bg-surface-2 text-text-2 hover:border-border-strong hover:text-text'}`}
            >
              ${v}
            </button>
          ))}
        </div>
        <input
          type="range"
          min={MIN_PREMIUM}
          max={sliderMax}
          step={1}
          value={Math.min(sliderMax, quote.premium)}
          onChange={(e) => onPremiumChange(Number(e.target.value))}
          className="mt-4"
          style={{ ['--pct' as string]: `${pct}%` }}
          aria-label="Premium slider"
        />
      </div>

      <div className="relative flex items-center justify-center">
        <div className="absolute inset-x-5 top-1/2 h-px bg-border" />
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface-2 text-muted">
          <ArrowDown size={14} />
        </span>
      </div>

      <div className="relative overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_100%,rgba(34,197,94,0.10),rgba(34,197,94,0))]" />
        <div className="relative">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-faint">You get if it rains</label>
            <motion.span
              key={bump}
              initial={{ scale: 0.9, opacity: 0.6 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 18 }}
              className="tnum rounded-md bg-green-soft px-2 py-0.5 text-xs font-bold text-green"
            >
              {multiplier.toFixed(1)}× payout
            </motion.span>
          </div>
          <motion.div
            key={`n-${bump}`}
            initial={{ y: 6, opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.25 }}
            className="tnum mt-1 text-[44px] font-extrabold leading-none tracking-tight text-green"
          >
            {fmtUSD(payout, 2)}
          </motion.div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-3 text-xs">
              <span className="w-14 text-faint">Premium</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                <motion.div className="h-full rounded-full bg-text/40" animate={{ width: `${premiumBar}%` }} transition={{ type: 'spring', stiffness: 160, damping: 24 }} />
              </div>
              <span className="tnum w-16 text-right text-text-2">{fmtUSD(quote.premium)}</span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="w-14 text-faint">Payout</span>
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                <motion.div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#16A34A,#22C55E,#86EFAC)] shadow-[0_0_12px_rgba(34,197,94,0.6)]"
                  animate={{ width: `${payoutBar}%` }}
                  transition={{ type: 'spring', stiffness: 160, damping: 24 }}
                />
              </div>
              <span className="tnum w-16 text-right font-semibold text-green">{fmtUSD(quote.payout, 2)}</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg border border-border bg-bg/60 p-2.5">
              <div className="text-faint">Price per $1 cover</div>
              <div className="tnum mt-0.5 text-sm font-bold">{fmtCents(quote.price)}</div>
            </div>
            <div className="rounded-lg border border-border bg-bg/60 p-2.5">
              <div className="text-faint">Pays if ≥ threshold</div>
              <div className="tnum mt-0.5 flex items-center gap-1 text-sm font-bold"><CloudRain size={13} className="text-rain" />{Math.round(quote.consensus * 100)}% likely</div>
            </div>
          </div>

          <Button size="lg" className="mt-4 w-full" onClick={onBuy}>
            <Lock size={15} />
            {ctaLabel ?? `Lock in ${fmtCents(quote.price)} · Pay ${fmtUSD(quote.premium)}`}
          </Button>
          <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-relaxed text-faint">
            <Info size={12} className="mt-0.5 shrink-0" />
            Price moves with the forecast. Lock it in now and it won't change, even if the forecast gets worse.
          </p>
        </div>
      </div>
    </div>
  )
}
