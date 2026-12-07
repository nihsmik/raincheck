import { Gift, Lock, Mail, Umbrella } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Button, Card } from '../components/ui'
import { authErrorMessage, useAuth } from '../lib/auth'
import { supabase } from '../lib/supabase'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Only follow in-app paths after login. */
function safeNext(raw: string | null) {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard'
}

export function Login() {
  return <AuthForm mode="login" />
}

export function Signup() {
  return <AuthForm mode="signup" />
}

function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { session, refreshProfile } = useAuth()
  const next = safeNext(params.get('next'))
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [ref, setRef] = useState((params.get('ref') ?? '').toUpperCase())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (session) return <Navigate to={next} replace />

  const valid = EMAIL_RE.test(email.trim()) && password.length >= 6
  const otherLink = `${mode === 'login' ? '/signup' : '/login'}${params.toString() ? `?${params}` : ''}`

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    setError(null)
    const { error } =
      mode === 'signup'
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { data: ref.trim() ? { referral_code: ref.trim() } : {} } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setBusy(false)
    if (error) {
      setError(authErrorMessage(error.message))
      return
    }
    await refreshProfile()
    navigate(next, { replace: true })
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-14 sm:px-6">
      <div className="mb-6 text-center">
        <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-green text-[#06240F]">
          <Umbrella size={24} strokeWidth={2.5} />
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight">{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="mt-1 text-sm text-muted">
          {mode === 'signup' ? 'Get $10 in credit to place your first cover.' : 'Log in to see your covers and balance.'}
        </p>
      </div>

      {mode === 'signup' && (
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-green/30 bg-green-soft px-4 py-3 text-sm">
          <Gift size={18} className="shrink-0 text-green" />
          <span className="text-text-2">
            <span className="font-semibold text-green">$10 welcome credit</span> lands in your wallet the moment you sign up.
          </span>
        </div>
      )}

      <Card className="p-5">
        <form onSubmit={submit} className="space-y-3">
          <Field icon={<Mail size={16} />}>
            <input type="email" inputMode="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} autoFocus />
          </Field>
          <Field icon={<Lock size={16} />}>
            <input
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              placeholder={mode === 'signup' ? 'Password (6+ characters)' : 'Password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </Field>
          {mode === 'signup' && (
            <Field icon={<Gift size={16} />}>
              <input placeholder="Referral code (optional)" value={ref} onChange={(e) => setRef(e.target.value.toUpperCase())} maxLength={12} className={`${inputCls} uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal`} />
            </Field>
          )}
          {error && <p className="rounded-lg border border-rose/30 bg-rose-soft px-3 py-2 text-xs text-rose">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={!valid || busy}>
            {busy ? 'Please wait…' : mode === 'signup' ? 'Sign up and get $10' : 'Log in'}
          </Button>
        </form>
      </Card>

      <p className="mt-4 text-center text-sm text-muted">
        {mode === 'signup' ? 'Already have an account?' : 'New to Raincheck?'}{' '}
        <Link to={otherLink} className="font-semibold text-green hover:underline">
          {mode === 'signup' ? 'Log in' : 'Sign up'}
        </Link>
      </p>
      <p className="mt-6 text-center text-[11px] leading-relaxed text-faint">
        Raincheck is a course prototype. Balances are virtual credit with no cash value.
      </p>
    </div>
  )
}

const inputCls = 'h-12 w-full rounded-lg border border-border bg-bg pl-10 pr-3 text-[15px] text-text placeholder:text-faint outline-none transition focus:border-green/60 focus:ring-2 focus:ring-green/20'

function Field({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint">{icon}</span>
      {children}
    </div>
  )
}

/** Wrap a page that needs a signed-in user (and optionally an admin). */
export function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { session, profile } = useAuth()
  const location = useLocation()
  if (session === undefined || (session && !profile)) {
    return (
      <div className="flex justify-center py-24">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-green" />
      </div>
    )
  }
  if (!session) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (admin && !profile?.is_admin) return <Navigate to="/" replace />
  return <>{children}</>
}
