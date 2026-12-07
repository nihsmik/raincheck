export * from '@shared/quote.ts'

export function spreadLabel(spread: number, source: 'forecast' | 'climatology' = 'forecast'): { label: string; tone: 'green' | 'amber' | 'rose' | 'neutral' } {
  if (source === 'climatology') return { label: 'Seasonal average', tone: 'neutral' }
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
