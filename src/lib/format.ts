export const fmtUSD = (n: number, digits = 0) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: digits, minimumFractionDigits: digits })

export const fmtPct = (p: number, digits = 0) => `${(p * 100).toFixed(digits)}%`

export const fmtCents = (price: number) => `${Math.round(price * 100)}¢`

export const fmtDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' }) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-US', opts)

export const fmtDateLong = (iso: string) =>
  fmtDate(iso, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

export const toISODate = (d: Date) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export const addDays = (d: Date, n: number) => {
  const c = new Date(d)
  c.setDate(c.getDate() + n)
  return c
}

export const today = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

export const daysUntil = (iso: string) => {
  const target = new Date(iso + 'T00:00:00')
  return Math.round((target.getTime() - today().getTime()) / 86400000)
}

export const fmtMm = (mm: number) => `${mm.toFixed(1)} mm`
