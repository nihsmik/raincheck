// Pricing engine shared by the web app and the place-bet Edge Function, so the
// price a user sees is the price the server charges.
import { AGENCIES, type Agency } from './agencies.ts'
import { cityById, type City } from './cities.ts'
import type { CityForecast } from './forecast.ts'

export type Threshold = 'light' | 'moderate' | 'heavy'
export type Window = 'allday' | 'morning' | 'afternoon' | 'evening'

export const THRESHOLDS: Record<Threshold, { label: string; mm: number; factor: number; hint: string }> = {
  light: { label: 'Light', mm: 1, factor: 1.0, hint: 'Any measurable rain' },
  moderate: { label: 'Moderate', mm: 5, factor: 0.62, hint: 'Umbrellas out' },
  heavy: { label: 'Heavy', mm: 10, factor: 0.38, hint: 'Event-ending downpour' },
}

export const WINDOWS: Record<Window, { label: string; hours: string; start: number; end: number; factor: number }> = {
  allday: { label: 'All day', hours: '00:00 – 24:00', start: 0, end: 24, factor: 1.0 },
  morning: { label: 'Morning', hours: '06:00 – 12:00', start: 6, end: 12, factor: 0.58 },
  afternoon: { label: 'Afternoon', hours: '12:00 – 18:00', start: 12, end: 18, factor: 0.64 },
  evening: { label: 'Evening', hours: '18:00 – 24:00', start: 18, end: 24, factor: 0.6 },
}

export const isThreshold = (v: unknown): v is Threshold => typeof v === 'string' && v in THRESHOLDS
export const isWindow = (v: unknown): v is Window => typeof v === 'string' && v in WINDOWS

export const LOADING = 1.2
export const FEE = 0.03
export const MIN_PRICE = 0.06
export const MAX_PRICE = 0.92
export const MIN_PREMIUM = 1
export const MAX_PREMIUM = 5000
export const MIN_LEAD_DAYS = 2
/** Open-Meteo forecasts reach 16 days (today + 15). */
export const MAX_LEAD_DAYS = 15
/** Share of each agency's probability that comes from climatology (forecasts are overconfident). */
export const CLIMO_BLEND = 0.15

export const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// ---------------------------------------------------------------------------
// Dates (ISO yyyy-mm-dd, always in the city's local calendar)
// ---------------------------------------------------------------------------

export function localToday(timezone: string, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDaysISO(iso: string, n: number): string {
  const d = new Date(iso + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((Date.parse(toISO + 'T00:00:00Z') - Date.parse(fromISO + 'T00:00:00Z')) / 86400000)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const shortLabel = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1]} ${Number(iso.slice(8, 10))}`

// ---------------------------------------------------------------------------
// Forecast → probability
// ---------------------------------------------------------------------------

export type AgencyForecast = {
  agency: Agency
  /** False when this model's run doesn't reach the date yet. */
  available: boolean
  probability: number
  expectedMm: number
  /** Max hourly chance of precipitation in the window, if the model publishes it. */
  pop: number | null
}

export type ForecastSource = 'forecast' | 'climatology'

export type Consensus = {
  climatology: number
  forecasts: AgencyForecast[]
  consensus: number
  spread: number
  source: ForecastSource
}

export function climatologyProbability(city: City, date: string, threshold: Threshold, window: Window): number {
  const month = Number(date.slice(5, 7)) - 1
  return clamp(city.climatology[month] * THRESHOLDS[threshold].factor * WINDOWS[window].factor, 0.02, 0.9)
}

/**
 * Probability that ≥ threshold mm falls in the window, from one model.
 * - Deterministic part: a smooth S-curve of forecast mm vs the threshold
 *   (≈56% when the model forecasts exactly the threshold).
 * - If the model publishes precipitation probability, half the weight goes to
 *   that (scaled down for higher thresholds).
 * - Finally blended 85/15 with climatology.
 */
function agencyForecast(fc: CityForecast, agency: Agency, date: string, threshold: Threshold, window: Window, climo: number): AgencyForecast {
  const none: AgencyForecast = { agency, available: false, probability: climo, expectedMm: 0, pop: null }
  const series = fc.models[agency.id]
  if (!series) return none
  const { start, end } = WINDOWS[window]
  let hours = 0
  let have = 0
  let mm = 0
  let popMax: number | null = null
  for (let i = 0; i < fc.time.length; i++) {
    const t = fc.time[i]
    if (t.slice(0, 10) !== date) continue
    const hour = Number(t.slice(11, 13))
    if (hour < start || hour >= end) continue
    hours++
    const p = series.precip[i]
    if (p !== null && p !== undefined) {
      have++
      mm += p
    }
    const pop = series.pop[i]
    if (pop !== null && pop !== undefined) popMax = Math.max(popMax ?? 0, pop)
  }
  if (hours === 0 || have < hours * 0.75) return none
  mm = (mm * hours) / have

  const T = THRESHOLDS[threshold].mm
  const pDet = mm <= 0 ? 0 : mm ** 1.5 / (mm ** 1.5 + (0.85 * T) ** 1.5)
  const raw = popMax !== null ? 0.5 * pDet + 0.5 * (popMax / 100) * THRESHOLDS[threshold].factor : pDet
  const probability = clamp((1 - CLIMO_BLEND) * raw + CLIMO_BLEND * climo, 0.01, 0.97)
  return { agency, available: true, probability, expectedMm: mm, pop: popMax }
}

export function consensusFor(fc: CityForecast | null | undefined, city: City, date: string, threshold: Threshold, window: Window): Consensus {
  const climatology = climatologyProbability(city, date, threshold, window)
  const forecasts = AGENCIES.map((a) =>
    fc ? agencyForecast(fc, a, date, threshold, window, climatology) : { agency: a, available: false, probability: climatology, expectedMm: 0, pop: null },
  )
  const live = forecasts.filter((f) => f.available)
  if (live.length === 0) {
    return { climatology, forecasts, consensus: climatology, spread: 0.25, source: 'climatology' }
  }
  const totalW = live.reduce((s, f) => s + f.agency.weight, 0)
  const consensus = live.reduce((s, f) => s + f.probability * f.agency.weight, 0) / totalW
  const probs = live.map((f) => f.probability)
  const spread = live.length >= 2 ? Math.max(...probs) - Math.min(...probs) : 0.15
  return { climatology, forecasts, consensus, spread, source: 'forecast' }
}

export function priceFromProbability(p: number, spread: number): { price: number; uncertaintyLoad: number } {
  const uncertaintyLoad = 1 + spread * 0.5
  const price = clamp(p * LOADING * uncertaintyLoad + FEE, MIN_PRICE, MAX_PRICE)
  return { price, uncertaintyLoad }
}

// ---------------------------------------------------------------------------
// Quote
// ---------------------------------------------------------------------------

export type QuoteInput = {
  cityId: string
  date: string // ISO yyyy-mm-dd, city-local
  threshold: Threshold
  window: Window
  premium: number
}

export type OutlookPoint = { date: string; label: string; probability: number; price: number; source: ForecastSource }

export type Quote = Consensus & {
  city: City
  input: QuoteInput
  uncertaintyLoad: number
  price: number // $ per $1 of cover
  premium: number
  payout: number
  multiplier: number
  /** Same cover priced for each of the next 16 days (today … today+15). */
  outlook: OutlookPoint[]
  leadDays: number
  today: string
}

export function computeQuote(input: QuoteInput, fc?: CityForecast | null, todayISO?: string): Quote {
  const city = cityById(input.cityId) ?? cityById('nyc')!
  const today = todayISO ?? localToday(city.timezone)
  const c = consensusFor(fc, city, input.date, input.threshold, input.window)
  const { price, uncertaintyLoad } = priceFromProbability(c.consensus, c.spread)

  const premium = clamp(Math.round(input.premium), MIN_PREMIUM, MAX_PREMIUM)
  const payout = Math.round((premium / price) * 100) / 100

  const outlook: OutlookPoint[] = []
  for (let i = 0; i <= MAX_LEAD_DAYS; i++) {
    const date = addDaysISO(today, i)
    const o = date === input.date ? c : consensusFor(fc, city, date, input.threshold, input.window)
    outlook.push({ date, label: i === 0 ? 'Today' : shortLabel(date), probability: o.consensus, price: priceFromProbability(o.consensus, o.spread).price, source: o.source })
  }

  return {
    ...c,
    city,
    input: { ...input, premium },
    uncertaintyLoad,
    price,
    premium,
    payout,
    multiplier: 1 / price,
    outlook,
    leadDays: daysBetween(today, input.date),
    today,
  }
}

/** Sum of hourly mm over a window (hours indexed 0..23 local). */
export function windowSum(hourly: (number | null)[], window: Window): { mm: number; hours: number } {
  const { start, end } = WINDOWS[window]
  let mm = 0
  let hours = 0
  for (let h = start; h < end; h++) {
    const v = hourly[h]
    if (v !== null && v !== undefined) {
      mm += v
      hours++
    }
  }
  return { mm: Math.round(mm * 100) / 100, hours }
}
