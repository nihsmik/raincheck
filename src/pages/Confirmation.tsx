import { motion } from 'framer-motion'
import { Check, Download, LayoutDashboard } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useEmailGate } from '../components/EmailGate'
import { Button, Card } from '../components/ui'
import { cityById } from '../data/cities'
import { fmtDateLong, fmtUSD } from '../lib/format'
import { getPolicy } from '../lib/policies'
import { THRESHOLDS, WINDOWS } from '../lib/pricing'

export function Confirmation() {
  const { id = '' } = useParams()
  const policy = getPolicy(id)
  const { gate } = useEmailGate()
  if (!policy) return <Navigate to="/dashboard" replace />
  const city = cityById(policy.cityId)!

  return (
    <div className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        className="pulse-ring relative mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green text-[#06240F]"
      >
        <Check size={40} strokeWidth={3} />
      </motion.div>
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight">You're covered.</h1>
      <p className="mt-2 text-sm text-muted">
        Policy <span className="tnum font-semibold text-text">{policy.id}</span> is active. If it rains, we pay. Nothing else to do.
      </p>

      <Card className="mt-8 p-5 text-left">
        <div className="text-lg font-bold">{policy.title}</div>
        <div className="text-sm text-muted">{city.flag} {city.venue}, {city.name} · {fmtDateLong(policy.date)}</div>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg border border-border bg-surface-2 p-3">
            <div className="text-xs text-faint">Paid</div>
            <div className="tnum text-xl font-extrabold">{fmtUSD(policy.premium)}</div>
          </div>
          <div className="rounded-lg border border-green/30 bg-green-soft p-3">
            <div className="text-xs text-green/80">Payout if it rains</div>
            <div className="tnum text-xl font-extrabold text-green">{fmtUSD(policy.payout)}</div>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-muted">
          Pays if {city.station} records ≥ {THRESHOLDS[policy.threshold].mm} mm between {WINDOWS[policy.window].hours} local time.
        </p>
      </Card>

      <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
        <Link to="/dashboard">
          <Button size="lg" className="w-full sm:w-auto"><LayoutDashboard size={16} /> View my covers</Button>
        </Link>
        <Button size="lg" variant="secondary" onClick={() => gate({ source: 'confirmation_pdf', title: 'Policy documents at launch' })}>
          <Download size={16} /> Download policy
        </Button>
      </div>
    </div>
  )
}
