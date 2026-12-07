import { AnimatePresence, motion } from 'framer-motion'
import { Check, Sparkles, X } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { track } from '../lib/api'
import { Button } from './ui'

type Options = {
  /** Logged as feature_interest so the admin dashboard can see demand. */
  feature: string
  title?: string
  body?: string
}

type Ctx = { show: (o: Options) => void }
const C = createContext<Ctx | null>(null)

export function useComingSoon() {
  const v = useContext(C)
  if (!v) throw new Error('useComingSoon outside provider')
  return v
}

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const [opts, setOpts] = useState<Options | null>(null)
  const show = useCallback((o: Options) => {
    if (o.feature !== 'deposit') track('feature_interest', { feature: o.feature })
    setOpts(o)
  }, [])
  const value = useMemo(() => ({ show }), [show])
  return (
    <C.Provider value={value}>
      {children}
      <AnimatePresence>
        {opts && (
          <Modal onClose={() => setOpts(null)}>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-green/30 bg-green-soft text-green">
              <Sparkles size={22} />
            </div>
            <h3 className="text-xl font-bold tracking-tight">{opts.title ?? 'Coming soon'}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              {opts.body ?? "We're building this next. Thanks for tapping it: it tells us what to ship first."}
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-border bg-surface-2 px-3 py-2 text-xs text-text-2">
              <Check size={14} className="text-green" /> Your interest has been noted.
            </div>
            <Button size="lg" className="mt-5 w-full" onClick={() => setOpts(null)}>
              Got it
            </Button>
          </Modal>
        )}
      </AnimatePresence>
    </C.Provider>
  )
}

export function Modal({ children, onClose, labelledBy }: { children: ReactNode; onClose: () => void; labelledBy?: string }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center p-4 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
        initial={{ y: 24, scale: 0.98, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 16, scale: 0.98, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-[radial-gradient(80%_100%_at_50%_0%,rgba(34,197,94,0.18),rgba(34,197,94,0))]" />
        <button onClick={onClose} aria-label="Close" className="absolute right-3 top-3 z-10 rounded-md p-1.5 text-muted hover:bg-surface-3 hover:text-text">
          <X size={18} />
        </button>
        <div className="relative p-6 pt-7">{children}</div>
      </motion.div>
    </motion.div>
  )
}
