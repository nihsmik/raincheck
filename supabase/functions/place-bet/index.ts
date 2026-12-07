// Places a cover (bet) for the signed-in user.
// The price is computed here from a fresh Open-Meteo forecast, never taken
// from the browser, then the database debits the stake atomically.
import { createClient } from 'npm:@supabase/supabase-js@2'
import { cityById } from '../_shared/cities.ts'
import { fetchForecasts } from '../_shared/forecast.ts'
import { computeQuote, isThreshold, isWindow, localToday, MAX_LEAD_DAYS, MAX_PREMIUM, MIN_LEAD_DAYS, MIN_PREMIUM } from '../_shared/quote.ts'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json(405, { error: 'POST only' })

  const url = Deno.env.get('SUPABASE_URL')!
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })

  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return json(401, { error: 'Sign in to place a cover.' })
  const { data: userData, error: userErr } = await admin.auth.getUser(token)
  if (userErr || !userData.user) return json(401, { error: 'Your session expired. Sign in again.' })
  const userId = userData.user.id

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return json(400, { error: 'Invalid request.' })
  }

  const city = cityById(String(body.cityId ?? ''))
  const date = String(body.date ?? '')
  const threshold = body.threshold
  const window = body.window
  const stake = Number(body.stake)
  const title = String(body.title ?? '').trim()

  if (!city) return json(400, { error: 'Unknown city.' })
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return json(400, { error: 'Invalid date.' })
  if (!isThreshold(threshold) || !isWindow(window)) return json(400, { error: 'Invalid cover terms.' })
  if (!Number.isInteger(stake) || stake < MIN_PREMIUM || stake > MAX_PREMIUM) {
    return json(400, { error: `Stake must be a whole amount between $${MIN_PREMIUM} and $${MAX_PREMIUM}.` })
  }

  const today = localToday(city.timezone)
  let forecasts
  try {
    forecasts = await fetchForecasts([city])
  } catch (e) {
    console.error('forecast fetch failed', e)
    return json(503, { error: 'Live forecast is unavailable right now. Try again in a minute.' })
  }

  const quote = computeQuote({ cityId: city.id, date, threshold, window, premium: stake }, forecasts[city.id], today)
  if (quote.leadDays < MIN_LEAD_DAYS || quote.leadDays > MAX_LEAD_DAYS) {
    return json(400, { error: `Covers can be bought ${MIN_LEAD_DAYS} to ${MAX_LEAD_DAYS} days ahead (local time in ${city.name}).` })
  }

  const snapshot = {
    source: quote.source,
    consensus: quote.consensus,
    spread: quote.spread,
    climatology: quote.climatology,
    fetchedAt: forecasts[city.id]?.fetchedAt ?? null,
    agencies: quote.forecasts.map((f) => ({
      id: f.agency.id,
      available: f.available,
      probability: Math.round(f.probability * 1000) / 1000,
      expectedMm: Math.round(f.expectedMm * 10) / 10,
      pop: f.pop,
    })),
  }

  const { data: bet, error } = await admin.rpc('place_bet', {
    p_user: userId,
    p_title: title || `Rain cover · ${city.venue}`,
    p_city: city.id,
    p_date: date,
    p_threshold: threshold,
    p_window: window,
    p_stake: stake,
    p_price: Math.round(quote.price * 10000) / 10000,
    p_consensus: Math.round(quote.consensus * 10000) / 10000,
    p_forecast: snapshot,
  })

  if (error) {
    const userFacing = error.code === 'P0001' || error.code === 'P0002' || error.code === '23514'
    if (!userFacing) console.error('place_bet failed', error)
    return json(400, { error: error.code === '23514' ? 'Not enough credit.' : userFacing ? error.message : 'Could not place the cover.' })
  }

  return json(200, { bet })
})
