import type { Bet, Withdrawal } from './api'
import type { Profile } from './auth'
import { supabase } from './supabase'

export type Metrics = {
  acquisition: { signups: number; signups_7d: number; daily: { date: string; signups: number; bets: number }[] }
  activation: { activated: number }
  retention: { repeat_bettors: number; multi_day_bettors: number }
  referral: { referred_signups: number; referral_copies: number; referrers: number }
  revenue: {
    deposit_clicks: number
    deposit_clickers: number
    total_staked: number
    total_paid_out: number
    bets_total: number
    bets_active: number
    withdrawals_pending: number
    withdrawals_pending_amount: number
    credit_outstanding: number
  }
  interest: Record<string, number>
}

export type AdminBet = Bet & { owner: { email: string } | null }
export type AdminWithdrawal = Withdrawal & { owner: { email: string; balance: number } | null }

async function unwrap<T>(p: PromiseLike<{ data: unknown; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await p
  if (error) throw new Error(error.message)
  return data as T
}

export const fetchMetrics = () => unwrap<Metrics>(supabase.rpc('admin_metrics'))

export const fetchActiveBets = () =>
  unwrap<AdminBet[]>(supabase.from('bets').select('*, owner:profiles!bets_user_id_fkey(email)').eq('status', 'active').order('event_date').order('created_at'))

export const fetchRecentSettled = () =>
  unwrap<AdminBet[]>(supabase.from('bets').select('*, owner:profiles!bets_user_id_fkey(email)').neq('status', 'active').order('settled_at', { ascending: false }).limit(20))

export const fetchWithdrawals = () =>
  unwrap<AdminWithdrawal[]>(
    supabase.from('withdrawals').select('*, owner:profiles!withdrawals_user_id_fkey(email, balance)').order('created_at', { ascending: false }).limit(100),
  )

export const fetchUsers = () => unwrap<Profile[]>(supabase.from('profiles').select('*').order('created_at', { ascending: false }).limit(500))

export const settleBet = (betId: string, won: boolean, recordedMm: number | null) =>
  unwrap<Bet>(supabase.rpc('admin_settle_bet', { p_bet: betId, p_won: won, p_recorded_mm: recordedMm }))

export const processWithdrawal = (id: string, approve: boolean, note: string) =>
  unwrap<Withdrawal>(supabase.rpc('admin_process_withdrawal', { p_id: id, p_approve: approve, p_note: note }))

export const grantCredit = (userId: string, amount: number, memo: string) =>
  unwrap<number>(supabase.rpc('admin_grant', { p_user: userId, p_amount: amount, p_memo: memo }))
