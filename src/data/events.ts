import { cityById } from './cities'
import { addDaysISO, localToday } from '../lib/pricing'
import type { Threshold, Window } from '../lib/pricing'

export type Category = 'Weddings' | 'Festivals' | 'Sports' | 'Travel' | 'Business'
export const CATEGORIES: Array<'All' | Category> = ['All', 'Weddings', 'Festivals', 'Sports', 'Travel', 'Business']

export type FeaturedEvent = {
  id: string
  cityId: string
  title: string
  category: Category
  daysAhead: number
  threshold: Threshold
  window: Window
  covered: number // $ total cover sold (display only)
  buyers: number
}

const RAW: Omit<FeaturedEvent, 'id'>[] = [
  { cityId: 'nyc', title: 'Garden wedding at the Conservatory', category: 'Weddings', daysAhead: 6, threshold: 'light', window: 'afternoon', covered: 184200, buyers: 212 },
  { cityId: 'lon', title: 'Hyde Park Winter Run', category: 'Sports', daysAhead: 10, threshold: 'moderate', window: 'morning', covered: 96400, buyers: 318 },
  { cityId: 'tyo', title: 'Yoyogi Open-Air Market', category: 'Festivals', daysAhead: 4, threshold: 'light', window: 'allday', covered: 142800, buyers: 540 },
  { cityId: 'sel', title: 'Han River night concert', category: 'Festivals', daysAhead: 12, threshold: 'moderate', window: 'evening', covered: 221000, buyers: 876 },
  { cityId: 'syd', title: 'Bondi beach wedding', category: 'Weddings', daysAhead: 3, threshold: 'light', window: 'afternoon', covered: 73500, buyers: 64 },
  { cityId: 'lax', title: 'Santa Monica food truck fair', category: 'Business', daysAhead: 9, threshold: 'light', window: 'allday', covered: 58900, buyers: 41 },
  { cityId: 'sin', title: 'Marina Bay company offsite', category: 'Business', daysAhead: 11, threshold: 'heavy', window: 'afternoon', covered: 310000, buyers: 27 },
  { cityId: 'ber', title: 'Tiergarten Christmas market opening', category: 'Festivals', daysAhead: 14, threshold: 'light', window: 'evening', covered: 88700, buyers: 203 },
  { cityId: 'rio', title: 'Ipanema sunset party', category: 'Travel', daysAhead: 8, threshold: 'moderate', window: 'evening', covered: 44300, buyers: 158 },
  { cityId: 'par', title: 'Tuileries proposal picnic', category: 'Travel', daysAhead: 7, threshold: 'light', window: 'afternoon', covered: 12900, buyers: 36 },
  { cityId: 'yyz', title: 'High Park charity 10K', category: 'Sports', daysAhead: 13, threshold: 'moderate', window: 'morning', covered: 67200, buyers: 290 },
  { cityId: 'dxb', title: 'Jumeirah rooftop gala', category: 'Business', daysAhead: 5, threshold: 'light', window: 'evening', covered: 405000, buyers: 19 },
]

export const FEATURED: FeaturedEvent[] = RAW.map((e, i) => ({ ...e, id: `ev-${i + 1}-${e.cityId}` }))

/** City-local date, so lead days match what the server checks. */
export const eventDate = (e: FeaturedEvent) => addDaysISO(localToday(cityById(e.cityId)!.timezone), e.daysAhead)

export const eventById = (id: string) => FEATURED.find((e) => e.id === id)
