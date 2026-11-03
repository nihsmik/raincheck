import { useSyncExternalStore } from 'react'
import { addDays, toISODate, today } from './format'
import type { Threshold, Window } from './pricing'

export type PolicyStatus = 'active' | 'paid' | 'expired'

export type Policy = {
  id: string
  cityId: string
  title: string
  date: string
  threshold: Threshold
  window: Window
  premium: number
  payout: number
  price: number
  purchasedAt: string
  status: PolicyStatus
  recordedMm?: number
}

const KEY = 'rc_policies'
const listeners = new Set<() => void>()

function seedPolicies(): Policy[] {
  const t = today()
  return [
    { id: 'RC-7F2K1Q', cityId: 'lon', title: 'Rooftop engagement party', date: toISODate(addDays(t, -12)), threshold: 'light', window: 'evening', premium: 120, payout: 342.86, price: 0.35, purchasedAt: toISODate(addDays(t, -31)), status: 'paid', recordedMm: 4.6 },
    { id: 'RC-3MZ8TA', cityId: 'lax', title: 'Beach volleyball tournament', date: toISODate(addDays(t, -5)), threshold: 'moderate', window: 'afternoon', premium: 60, payout: 1000, price: 0.06, purchasedAt: toISODate(addDays(t, -20)), status: 'expired', recordedMm: 0 },
    { id: 'RC-9QW4LP', cityId: 'tyo', title: 'Yoyogi Open-Air Market', date: toISODate(addDays(t, 18)), threshold: 'light', window: 'allday', premium: 200, payout: 571.43, price: 0.35, purchasedAt: toISODate(addDays(t, -3)), status: 'active' },
  ]
}

let cache: Policy[] | null = null

function read(): Policy[] {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(KEY)
    cache = raw ? (JSON.parse(raw) as Policy[]) : seedPolicies()
  } catch {
    cache = seedPolicies()
  }
  return cache
}

function write(next: Policy[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

export function addPolicy(p: Omit<Policy, 'id' | 'purchasedAt' | 'status'>): Policy {
  const id = 'RC-' + Math.random().toString(36).slice(2, 8).toUpperCase()
  const policy: Policy = { ...p, id, purchasedAt: toISODate(today()), status: 'active' }
  write([policy, ...read()])
  return policy
}

export function usePolicies(): Policy[] {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    read,
    read,
  )
}

export function getPolicy(id: string) {
  return read().find((p) => p.id === id)
}
