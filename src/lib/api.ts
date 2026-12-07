import { useCallback, useEffect, useState } from 'react'
import type { Threshold, Window } from './pricing'
import { supabase } from './supabase'

export type BetStatus = 'active' | 'won' | 'lost'

export type Bet = {
  id: string
  code: string
  user_id: string
  title: string
  city_id: string
  event_date: string
  threshold: Threshold
  time_window: Window
  stake: number
  price: number
  payout: number
  consensus: number
  forecast: {
    source?: string
    fetchedAt?: string | null
    agencies?: { id: string; available: boolean; probability: number; expectedMm: number }[]
  }
  status: BetStatus
  recorded_mm: number | null
  settled_at: string | null
  created_at: string
}

export type TxKind = 'signup_bonus' | 'bet' | 'payout' | 'withdrawal' | 'withdrawal_refund' | 'admin_grant' | 'referral_bonus'

export type Transaction = {
  id: number
  user_id: string
  kind: TxKind
  amount: number
  balance_after: number
  memo: string | null
  bet_id: string | null
  withdrawal_id: string | null
  created_at: string
}

export type Withdrawal = {
  id: string
  user_id: string
  amount: number
  destination: string
  status: 'pending' | 'approved' | 'rejected'
  admin_note: string | null
  processed_at: string | null
  created_at: string
}

export const TX_LABEL: Record<TxKind, string> = {
  signup_bonus: 'Welcome credit',
  bet: 'Cover purchased',
  payout: 'Rain payout',
  withdrawal: 'Withdrawal',
  withdrawal_refund: 'Withdrawal returned',
  admin_grant: 'Adjustment',
  referral_bonus: 'Referral bonus',
}

// ---------------------------------------------------------------------------
// Tiny data hook: run a query, expose { data, error, loading, reload }.
// ---------------------------------------------------------------------------

export function useQuery<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | undefined>(undefined)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps)

  useEffect(() => {
    let alive = true
    setLoading(true)
    run()
      .then((d) => {
        if (!alive) return
        setData(d)
        setError(null)
      })
      .catch((e: unknown) => alive && setError(e instanceof Error ? e.message : String(e)))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [run, tick])

  const reload = useCallback(() => setTick((t) => t + 1), [])
  return { data, error, loading, reload }
}

async function unwrap<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p
  if (error) throw new Error(error.message)
  return data as T
}

// ---------------------------------------------------------------------------
// User data
// ---------------------------------------------------------------------------

export const fetchMyBets = (userId: string) =>
  unwrap<Bet[]>(supabase.from('bets').select('*').eq('user_id', userId).order('created_at', { ascending: false }))

export const fetchBetByCode = (code: string) => unwrap<Bet | null>(supabase.from('bets').select('*').eq('code', code).maybeSingle())

export const fetchMyTransactions = (userId: string) =>
  unwrap<Transaction[]>(supabase.from('transactions').select('*').eq('user_id', userId).order('id', { ascending: false }).limit(100))

export const fetchMyWithdrawals = (userId: string) =>
  unwrap<Withdrawal[]>(supabase.from('withdrawals').select('*').eq('user_id', userId).order('created_at', { ascending: false }))

export const fetchReferralStats = () => unwrap<{ invited: number; activated: number; earned: number }>(supabase.rpc('my_referral_stats'))

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type PlaceBetInput = { cityId: string; date: string; threshold: Threshold; window: Window; stake: number; title?: string }

/** Priced and debited on the server (Edge Function `place-bet`). */
export async function placeBet(input: PlaceBetInput): Promise<Bet> {
  const { data, error } = await supabase.functions.invoke<{ bet: Bet }>('place-bet', { body: input })
  if (error) {
    // FunctionsHttpError carries the JSON body in `context`.
    const ctx = (error as { context?: Response }).context
    let msg = error.message
    if (ctx && typeof ctx.json === 'function') {
      try {
        const body = (await ctx.json()) as { error?: string }
        if (body.error) msg = body.error
      } catch {
        /* keep generic message */
      }
    }
    throw new Error(msg)
  }
  return data!.bet
}

export const requestWithdrawal = (amount: number, destination: string) =>
  unwrap<Withdrawal>(supabase.rpc('request_withdrawal', { p_amount: amount, p_destination: destination }))

export type AnalyticsEvent = 'deposit_click' | 'referral_copy' | 'referral_share' | 'feature_interest' | 'withdraw_open'

/** Fire-and-forget product analytics (feeds the admin AARRR view). */
export function track(name: AnalyticsEvent, props: Record<string, unknown> = {}) {
  supabase.auth.getSession().then(({ data }) => {
    supabase
      .from('analytics_events')
      .insert({ name, props, user_id: data.session?.user.id ?? null })
      .then(({ error }) => error && console.warn('[raincheck] track failed', error.message))
  })
}
