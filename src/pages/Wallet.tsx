import { AnimatePresence } from 'framer-motion'
import { ArrowDownLeft, ArrowUpRight, Check, Copy, Gift, Plus, Share2, Users, Wallet as WalletIcon } from 'lucide-react'
import { useState } from 'react'
import { Modal, useComingSoon } from '../components/ComingSoon'
import { Badge, Button, Card } from '../components/ui'
import { fetchMyTransactions, fetchMyWithdrawals, fetchReferralStats, requestWithdrawal, track, TX_LABEL, useQuery, type Withdrawal } from '../lib/api'
import { useAuth } from '../lib/auth'
import { fmtUSD } from '../lib/format'

const fmtWhen = (iso: string) => new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

export function Wallet() {
  const { profile, refreshProfile } = useAuth()
  const { show } = useComingSoon()
  const [withdrawOpen, setWithdrawOpen] = useState(false)
  const userId = profile!.id
  const txs = useQuery(() => fetchMyTransactions(userId), [userId])
  const wds = useQuery(() => fetchMyWithdrawals(userId), [userId])

  const pending = (wds.data ?? []).filter((w) => w.status === 'pending').reduce((s, w) => s + w.amount, 0)

  const deposit = () => {
    track('deposit_click', { balance: profile!.balance })
    show({
      feature: 'deposit',
      title: 'Deposits are coming soon',
      body: 'Card and bank top-ups open after the pilot. For now every account starts with $10 of credit, and rain payouts land here automatically.',
    })
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Wallet</h1>
      <p className="mt-1 text-sm text-muted">Your credit, payouts and withdrawals.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card className="relative overflow-hidden p-6">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_0%_0%,rgba(34,197,94,0.14),rgba(34,197,94,0))]" />
          <div className="relative">
            <div className="flex items-center gap-2 text-sm text-muted"><WalletIcon size={15} /> Available balance</div>
            <div className="tnum mt-2 text-5xl font-extrabold tracking-tight text-green">{fmtUSD(profile!.balance, 2)}</div>
            {pending > 0 && <div className="mt-1 text-xs text-muted">{fmtUSD(pending, 2)} held for pending withdrawals</div>}
            <div className="mt-6 flex flex-wrap gap-2">
              <Button onClick={deposit}><Plus size={16} /> Deposit</Button>
              <Button
                variant="secondary"
                onClick={() => {
                  track('withdraw_open')
                  setWithdrawOpen(true)
                }}
              >
                <ArrowUpRight size={16} /> Withdraw
              </Button>
            </div>
            <p className="mt-4 text-[11px] text-faint">Virtual credit for the course pilot. No real money moves.</p>
          </div>
        </Card>

        <ReferralCard code={profile!.referral_code} />
      </div>

      <h2 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-wider text-faint">Withdrawal requests</h2>
      <Card>
        {wds.data && wds.data.length > 0 ? (
          <ul className="divide-y divide-border">
            {wds.data.map((w) => (
              <WithdrawalRow key={w.id} w={w} />
            ))}
          </ul>
        ) : (
          <div className="p-6 text-center text-sm text-muted">{wds.loading ? 'Loading…' : 'No withdrawal requests yet.'}</div>
        )}
      </Card>

      <h2 className="mb-3 mt-10 text-sm font-semibold uppercase tracking-wider text-faint">History</h2>
      <Card>
        {txs.data && txs.data.length > 0 ? (
          <ul className="divide-y divide-border">
            {txs.data.map((t) => (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${t.amount > 0 ? 'bg-green-soft text-green' : 'bg-surface-3 text-text-2'}`}>
                  {t.amount > 0 ? <ArrowDownLeft size={16} /> : <ArrowUpRight size={16} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{TX_LABEL[t.kind]}</div>
                  <div className="truncate text-xs text-muted">{t.memo ?? ''} · {fmtWhen(t.created_at)}</div>
                </div>
                <div className="text-right">
                  <div className={`tnum text-sm font-bold ${t.amount > 0 ? 'text-green' : 'text-text'}`}>{t.amount > 0 ? '+' : '−'}{fmtUSD(Math.abs(t.amount), 2)}</div>
                  <div className="tnum text-[11px] text-faint">bal {fmtUSD(t.balance_after, 2)}</div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-6 text-center text-sm text-muted">{txs.loading ? 'Loading…' : 'Nothing yet.'}</div>
        )}
      </Card>

      <AnimatePresence>
        {withdrawOpen && (
          <WithdrawModal
            balance={profile!.balance}
            onClose={() => setWithdrawOpen(false)}
            onDone={() => {
              refreshProfile()
              txs.reload()
              wds.reload()
            }}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function WithdrawalRow({ w }: { w: Withdrawal }) {
  const tone = w.status === 'approved' ? 'green' : w.status === 'rejected' ? 'rose' : 'amber'
  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="tnum text-sm font-semibold">{fmtUSD(w.amount, 2)}</div>
        <div className="truncate text-xs text-muted">to {w.destination} · {fmtWhen(w.created_at)}</div>
        {w.admin_note && <div className="mt-0.5 text-xs text-text-2">Note: {w.admin_note}</div>}
      </div>
      <Badge tone={tone}>{w.status === 'pending' ? 'In review' : w.status === 'approved' ? 'Sent' : 'Returned to balance'}</Badge>
    </li>
  )
}

function WithdrawModal({ balance, onClose, onDone }: { balance: number; onClose: () => void; onDone: () => void }) {
  const [amount, setAmount] = useState(String(Math.floor(balance)))
  const [dest, setDest] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const n = Number(amount)
  const valid = Number.isFinite(n) && n >= 5 && n <= balance && dest.trim().length > 2

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    setError(null)
    try {
      await requestWithdrawal(Math.round(n * 100) / 100, dest.trim())
      setDone(true)
      onDone()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose} labelledBy="wd-title">
      {done ? (
        <div className="flex flex-col items-center py-4 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green text-[#06240F]"><Check size={28} strokeWidth={3} /></span>
          <h3 className="text-lg font-bold">Request received</h3>
          <p className="mt-1 text-sm text-muted">We review withdrawals within 2 business days. The amount is held from your balance until then.</p>
          <Button className="mt-5 w-full" onClick={onClose}>Done</Button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <h3 id="wd-title" className="text-xl font-bold tracking-tight">Withdraw</h3>
          <p className="mt-1 text-sm text-muted">Available: <span className="tnum font-semibold text-text">{fmtUSD(balance, 2)}</span> · minimum $5</p>
          <label className="mt-5 block text-xs font-semibold uppercase tracking-wider text-faint">Amount</label>
          <div className="mt-1.5 flex items-center rounded-lg border border-border bg-bg px-3 focus-within:border-green/60">
            <span className="text-lg font-bold text-muted">$</span>
            <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} className="tnum h-12 w-full bg-transparent pl-1 text-xl font-bold outline-none" />
            <button type="button" onClick={() => setAmount(String(balance))} className="text-xs font-semibold text-green hover:underline">Max</button>
          </div>
          <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-faint">Send to</label>
          <input
            value={dest}
            onChange={(e) => setDest(e.target.value)}
            maxLength={200}
            placeholder="Bank + account number, or PayPal email"
            className="mt-1.5 h-12 w-full rounded-lg border border-border bg-bg px-3 text-sm outline-none placeholder:text-faint focus:border-green/60"
          />
          {error && <p className="mt-3 rounded-lg border border-rose/30 bg-rose-soft px-3 py-2 text-xs text-rose">{error}</p>}
          {n > balance && <p className="mt-2 text-xs text-rose">That's more than your balance.</p>}
          <Button type="submit" size="lg" className="mt-5 w-full" disabled={!valid || busy}>{busy ? 'Sending…' : `Request ${Number.isFinite(n) && n > 0 ? fmtUSD(n, 2) : ''} withdrawal`}</Button>
          <p className="mt-3 text-center text-[11px] text-faint">Pilot: requests are reviewed by hand. No real money moves.</p>
        </form>
      )}
    </Modal>
  )
}

function ReferralCard({ code }: { code: string }) {
  const stats = useQuery(fetchReferralStats, [])
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/signup?ref=${code}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard blocked: the link is still visible to copy by hand */
    }
    track('referral_copy', { code })
  }

  const share = async () => {
    track('referral_share', { code })
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Raincheck', text: 'Rain cover for your plans. Sign up with my code and we both get $5.', url: link })
        return
      } catch {
        /* cancelled */
      }
    }
    copy()
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-green"><Gift size={16} /> Give $5, get $5</div>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">When a friend signs up with your code and places their first cover, you both get $5 of credit.</p>
      <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-bg p-1.5 pl-3">
        <span className="tnum flex-1 text-lg font-extrabold tracking-[0.2em]">{code}</span>
        <Button size="sm" variant="secondary" onClick={copy}>{copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy link</>}</Button>
        <Button size="sm" variant="ghost" onClick={share} aria-label="Share"><Share2 size={14} /></Button>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
        <Stat label="Invited" value={String(stats.data?.invited ?? 0)} icon={<Users size={12} />} />
        <Stat label="Covered" value={String(stats.data?.activated ?? 0)} />
        <Stat label="Earned" value={fmtUSD(stats.data?.earned ?? 0)} green />
      </div>
    </Card>
  )
}

function Stat({ label, value, icon, green }: { label: string; value: string; icon?: React.ReactNode; green?: boolean }) {
  return (
    <div className="rounded-lg border border-border bg-surface-2 p-2.5">
      <div className="flex items-center justify-center gap-1 text-faint">{icon}{label}</div>
      <div className={`tnum mt-0.5 text-base font-bold ${green ? 'text-green' : ''}`}>{value}</div>
    </div>
  )
}
