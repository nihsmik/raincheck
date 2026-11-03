import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { useAnimatedNumber } from '../hooks/useAnimatedNumber'
import { chanceTone } from '../lib/pricing'
import { toneText } from './ui'

export function ChanceDisplay({ probability, change, size = 'lg', label = 'chance of rain' }: { probability: number; change?: number; size?: 'md' | 'lg' | 'xl'; label?: string }) {
  const v = useAnimatedNumber(probability * 100)
  const tone = chanceTone(probability)
  const sizes = { md: 'text-3xl', lg: 'text-5xl', xl: 'text-6xl sm:text-7xl' }
  return (
    <div>
      <div className="flex items-baseline gap-2">
        <span className={`tnum font-extrabold tracking-tight ${sizes[size]} ${toneText[tone]}`}>{Math.round(v)}%</span>
        {change !== undefined && Math.abs(change) >= 0.005 && (
          <span className={`tnum inline-flex items-center gap-0.5 text-sm font-semibold ${change > 0 ? 'text-rose' : 'text-green'}`}>
            {change > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
            {Math.abs(Math.round(change * 100))} pts
          </span>
        )}
      </div>
      <div className="mt-0.5 text-sm text-muted">{label}</div>
    </div>
  )
}
