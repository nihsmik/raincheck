import { LogOut, Menu, Search, Shield, Umbrella, Wallet, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { CITIES } from '../data/cities'
import { useAuth } from '../lib/auth'
import { fmtUSD } from '../lib/format'
import { Button } from './ui'

const links = [
  { to: '/', label: 'Explore' },
  { to: '/quote', label: 'Get a quote' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/dashboard', label: 'My covers' },
  { to: '/wallet', label: 'Wallet' },
]

export function Nav() {
  const { session, profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [mobile, setMobile] = useState(false)

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const term = q.trim().toLowerCase()
    const city = CITIES.find((c) => c.name.toLowerCase().includes(term) || c.country.toLowerCase().includes(term))
    navigate(city ? `/quote?city=${city.id}` : '/quote')
    setQ('')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green text-[#06240F]">
            <Umbrella size={18} strokeWidth={2.5} />
          </span>
          <span className="text-[17px]">Raincheck</span>
        </Link>

        <form onSubmit={submitSearch} className="relative hidden flex-1 md:block md:max-w-md">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search a city — New York, Tokyo, London…"
            className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text placeholder:text-faint outline-none transition focus:border-border-strong focus:bg-surface-2"
          />
        </form>

        <nav className="ml-auto hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium transition ${isActive ? 'text-text' : 'text-muted hover:text-text'}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:ml-2 lg:flex">
          {session ? (
            <>
              {profile?.is_admin && (
                <Link to="/admin">
                  <Button variant="ghost" size="sm"><Shield size={14} /> Admin</Button>
                </Link>
              )}
              <Link to="/wallet" className="tnum inline-flex h-10 items-center gap-2 rounded-lg border border-green/30 bg-green-soft px-3 text-sm font-bold text-green transition hover:bg-green/20">
                <Wallet size={15} /> {profile ? fmtUSD(profile.balance, 2) : '…'}
              </Link>
              <Button variant="ghost" size="sm" onClick={() => { navigate('/'); signOut() }} aria-label="Log out">
                <LogOut size={15} />
              </Button>
            </>
          ) : (
            <>
              <Link to="/login"><Button variant="ghost">Log in</Button></Link>
              <Link to="/signup"><Button>Sign up · get $10</Button></Link>
            </>
          )}
        </div>

        <button className="ml-auto rounded-md p-2 text-text-2 lg:hidden" onClick={() => setMobile((v) => !v)} aria-label="Menu">
          {mobile ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobile && (
        <div className="border-t border-border bg-bg px-4 py-3 lg:hidden">
          <form onSubmit={submitSearch} className="relative mb-3">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search a city"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-9 pr-3 text-sm text-text placeholder:text-faint outline-none"
            />
          </form>
          <div className="flex flex-col">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setMobile(false)} className="rounded-md px-2 py-2.5 text-sm font-medium text-text-2 hover:bg-surface">
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-3 flex gap-2" onClick={() => setMobile(false)}>
            {session ? (
              <>
                <Link to="/wallet" className="flex-1">
                  <Button variant="secondary" className="tnum w-full"><Wallet size={15} /> {profile ? fmtUSD(profile.balance, 2) : '…'}</Button>
                </Link>
                {profile?.is_admin && (
                  <Link to="/admin"><Button variant="secondary"><Shield size={15} /></Button></Link>
                )}
                <Button variant="secondary" onClick={() => { navigate('/'); signOut() }} aria-label="Log out"><LogOut size={15} /></Button>
              </>
            ) : (
              <>
                <Link to="/login" className="flex-1"><Button variant="secondary" className="w-full">Log in</Button></Link>
                <Link to="/signup" className="flex-1"><Button className="w-full">Sign up · $10</Button></Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
