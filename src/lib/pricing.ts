import { AGENCIES, type Agency } from '../data/agencies'
import { cityById, type City } from '../data/cities'
import { clamp, seeded } from './rng'
import { daysUntil } from './format'

export type Threshold = 'light' | 'moderate' | 'heavy'
export type Window = 'allday' | 'morning' | 'afternoon' | 'evening'

export const THRESHOLDS: Record<Threshold, { label: string; mm: number; factor: number; hint: string }> = {
  light: { label: 'Light', mm: 1, factor: 1.0, hint: 'Any measurable rain' },
  moderate: { label: 'Moderate', mm: 5, factor: 0.62, hint: 'Umbrellas out' },
  heavy: { label: 'Heavy', mm: 10, factor: 0.38, hint: 'Event-ending downpour' },
}

export const WINDOWS: Record<Window, { label: string; hours: string; factor: number }> = {
  allday: { label: 'All day', hours: '00:00 – 24:00', factor: 1.0 },
  morning: { label: 'Morning', hours: '06:00 – 12:00', factor: 0.58 },
  afternoon: { label: 'Afternoon', hours: '12:00 – 18:00', factor: 0.64 },
  evening: { label: 'Evening', hours: '18:00 – 24:00', factor: 0.6 },
}

export const LOADING = 1.2
export const FEE = 0.03
export const MIN_PRICE = 0.06
export const MAX_PRICE = 0.92
export const MIN_PREMIUM = 10
export const MAX_PREMIUM = 5000
export const MIN_LEAD_DAYS = 2
export const MAX_LEAD_DAYS = 30

export type AgencyForecast = {
  agency: Agency
  probability: number
  expectedMm: number
  updatedHoursAgo: number
}

export type HistoryPoint = { day: number; label: string; probability: number; price: number }

export type QuoteInput = {
  cityId: string
  date: string // ISO yyyy-mm-dd
  threshold: Threshold
  window: Window
  premium: number
}

export type Quote = {
  city: City
  input: QuoteInput
  baseline: number
  consensus: number
  spread: number
  uncertaintyLoad: number
  price: number // $ per $1 of cover
  premium: number
  payout: number
  multiplier: number
  forecasts: AgencyForecast[]
  history: HistoryPoint[]
  change24h: number
  leadDays: number
}

function baseProbability(city: City, date: string): number {
  const month = new Date(date + 'T12:00:00').getMonth()
  const climo = city.climatology[month]
  const rnd = seeded(`${city.id}|${date}|base`)
  // Weather regime for that day: shift climatology by a seeded amount.
  const shift = (rnd() - 0.5) * 0.36 + (rnd() - 0.5) * 0.12
  return clamp(climo + shift, 0.03, 0.92)
}

export function priceFromProbability(p: number, spread: number): { price: number; uncertaintyLoad: number } {
  const uncertaintyLoad = 1 + spread * 0.5
  const price = clamp(p * LOADING * uncertaintyLoad + FEE, MIN_PRICE, MAX_PRICE)
  return { price, uncertaintyLoad }
}

export function computeQuote(input: QuoteInput): Quote {
  const city = cityById(input.cityId) ?? cityById('nyc')!
  const baseline = baseProbability(city, input.date)
  const scenarioP = clamp(baseline * THRESHOLDS[input.threshold].factor * WINDOWS[input.window].factor, 0.02, 0.9)

  const rnd = seeded(`${city.id}|${input.date}|${input.threshold}|${input.window}`)
  const forecasts: AgencyForecast[] = AGENCIES.map((agency) => {
    const noise = (rnd() - 0.5) * 0.26
    const probability = clamp(scenarioP + noise + agency.bias * 0.5, 0.01, 0.97)
    const expectedMm = Math.max(0, probability * (THRESHOLDS[input.threshold].mm * 1.6 + rnd() * 6))
    const updatedHoursAgo = Math.round(1 + rnd() * 11)
    return { agency, probability, expectedMm, updatedHoursAgo }
  })

  const totalW = forecasts.reduce((s, f) => s + f.agency.weight, 0)
  const consensus = forecasts.reduce((s, f) => s + f.probability * f.agency.weight, 0) / totalW
  const probs = forecasts.map((f) => f.probability)
  const spread = Math.max(...probs) - Math.min(...probs)
  const { price, uncertaintyLoad } = priceFromProbability(consensus, spread)

  const premium = clamp(Math.round(input.premium), MIN_PREMIUM, MAX_PREMIUM)
  const payout = premium / price
  const multiplier = 1 / price

  // 14-day random walk that ends at the current consensus.
  const hist = seeded(`${city.id}|${input.date}|hist`)
  const points: number[] = [consensus]
  for (let i = 1; i < 14; i++) {
    const prev = points[i - 1]
    const towardClimo = (baseline * 0.9 - prev) * 0.08
    const step = (hist() - 0.5) * 0.09 + towardClimo
    points.push(clamp(prev + step, 0.03, 0.95))
  }
  points.reverse()
  const history: HistoryPoint[] = points.map((p, i) => ({
    day: i - 13,
    label: i === 13 ? 'Now' : `${13 - i}d ago`,
    probability: p,
    price: priceFromProbability(p, spread).price,
  }))
  const change24h = consensus - history[12].probability

  return {
    city,
    input: { ...input, premium },
    baseline,
    consensus,
    spread,
    uncertaintyLoad,
    price,
    premium,
    payout,
    multiplier,
    forecasts,
    history,
    change24h,
    leadDays: daysUntil(input.date),
  }
}

export function spreadLabel(spread: number): { label: string; tone: 'green' | 'amber' | 'rose' } {
  if (spread < 0.12) return { label: 'Agencies agree', tone: 'green' }
  if (spread < 0.22) return { label: 'Some disagreement', tone: 'amber' }
  return { label: 'High disagreement', tone: 'rose' }
}

export function chanceTone(p: number): 'green' | 'amber' | 'rose' | 'rain' {
  if (p < 0.2) return 'green'
  if (p < 0.4) return 'amber'
  if (p < 0.6) return 'rain'
  return 'rose'
}
