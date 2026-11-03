import { AnimatePresence, motion } from 'framer-motion'
import { Check, Mail, Umbrella, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { getStoredLead, storeLead, submitLead } from '../lib/leads'
import { Button } from './ui'

type GateOptions = {
  source: string
  context?: string
  /** Runs after the email is captured (or immediately if already captured). */
  onContinue?: () => void
  title?: string
  body?: string
}

type GateCtx = {
  gate: (opts: GateOptions) => void
  captured: boolean
}

const Ctx = createContext<GateCtx | null>(null)

export function useEmailGate() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useEmailGate outside provider')
  return v
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function EmailGateProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [opts, setOpts] = useState<GateOptions | null>(null)
  const [captured, setCaptured] = useState<boolean>(() => !!getStoredLead())
  const location = useLocation()

  const gate = useCallback(
    (o: GateOptions) => {
      // Purchase flows continue straight through once an email is on file.
      // Everything else (log in, sign up, watch, share, footer links…) always
      // opens the modal so every click is a chance to collect or update an email.
      if (captured && o.onContinue) {
        o.onContinue()
        return
      }
      setOpts(o)
      setOpen(true)
    },
    [captured],
  )

  const value = useMemo(() => ({ gate, captured }), [gate, captured])

  return (
    <Ctx.Provider value={value}>
      {children}
      <AnimatePresence>
        {open && opts && (
          <Modal
            opts={opts}
            path={location.pathname}
            onClose={() => setOpen(false)}
            onCaptured={() => {
              setCaptured(true)
            }}
            onDone={() => {
              setOpen(false)
              opts.onContinue?.()
            }}
          />
        )}
      </AnimatePresence>
    </Ctx.Provider>
  )
}

function Modal({ opts, path, onClose, onCaptured, onDone }: { opts: GateOptions; path: string; onClose: () => void; onCaptured: () => void; onDone: () => void }) {
  const stored = getStoredLead()
  const [email, setEmail] = useState(stored?.email ?? '')
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const already = !!stored

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const valid = EMAIL_RE.test(email)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || state === 'loading') return
    setState('loading')
    try {
      await submitLead({
        email: email.trim(),
        source: opts.source,
        path,
        context: opts.context,
        referrer: document.referrer,
        utm: window.location.search,
      })
      storeLead(email.trim())
      onCaptured()
      setState('done')
      setTimeout(onDone, 1400)
    } catch {
      setState('error')
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
    >
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-title"
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
        initial={{ y: 24, scale: 0.98, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 16, scale: 0.98, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      >
        <div className="absolute inset-x-0 top-0 h-28 bg-[radial-gradient(80%_100%_at_50%_0%,rgba(34,197,94,0.18),rgba(34,197,94,0))]" />
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-muted hover:bg-surface-3 hover:text-text">
          <X size={18} />
        </button>

        <div className="relative p-6 pt-7">
          {state === 'done' ? (
            <div className="flex flex-col items-center py-6 text-center">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green text-[#06240F]"
              >
                <Check size={28} strokeWidth={3} />
              </motion.div>
              <h3 className="text-lg font-bold">{already ? "You're all set" : "You're on the list"}</h3>
              <p className="mt-1 text-sm text-muted">We'll email {email.trim()} the moment Raincheck goes live.</p>
            </div>
          ) : (
            <>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-green/30 bg-green-soft text-green">
                <Umbrella size={22} />
              </div>
              <h3 id="gate-title" className="text-xl font-bold tracking-tight">
                {opts.title ?? (already ? "You're on the early-access list" : 'Raincheck is launching soon')}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {opts.body ??
                  (already
                    ? 'This opens at launch. We already have your email; confirm it below or switch to a different address.'
                    : 'Leave your email to get early access and 20% off your first cover. No spam, one email when we launch.')}
              </p>
              {opts.context && (
                <div className="mt-3 rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-text-2">
                  <span className="text-faint">Saving your quote · </span>
                  {opts.context}
                </div>
              )}
              <form onSubmit={submit} className="mt-5 space-y-3">
                <div className="relative">
                  <Mail size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                  <input
                    ref={inputRef}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-12 w-full rounded-lg border border-border bg-bg pl-10 pr-3 text-[15px] text-text placeholder:text-faint outline-none transition focus:border-green/60 focus:ring-2 focus:ring-green/20"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={!valid || state === 'loading'}>
                  {state === 'loading' ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#06240F]/30 border-t-[#06240F]" />
                      Saving…
                    </span>
                  ) : (
                    already ? 'Keep me posted' : 'Get early access'
                  )}
                </Button>
                {state === 'error' && <p className="text-center text-xs text-rose">Something went wrong. Please try again.</p>}
                <p className="text-center text-[11px] leading-relaxed text-faint">
                  By continuing you agree to receive one launch email. Unsubscribe anytime.
                </p>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
