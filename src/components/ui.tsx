import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Tone = 'green' | 'amber' | 'rose' | 'rain' | 'neutral'

const toneClasses: Record<Tone, string> = {
  green: 'bg-green-soft text-green border-green/20',
  amber: 'bg-amber-soft text-amber border-amber/20',
  rose: 'bg-rose-soft text-rose border-rose/20',
  rain: 'bg-rain-soft text-rain border-rain/20',
  neutral: 'bg-surface-2 text-text-2 border-border',
}

export function Badge({ tone = 'neutral', children, className = '' }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${toneClasses[tone]} ${className}`}>
      {children}
    </span>
  )
}

export const toneText: Record<Tone, string> = {
  green: 'text-green',
  amber: 'text-amber',
  rose: 'text-rose',
  rain: 'text-rain',
  neutral: 'text-text',
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'rain'
  size?: 'sm' | 'md' | 'lg'
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...rest }: ButtonProps) {
  const base =
    'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-all duration-150 select-none disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-green/60 active:scale-[0.98]'
  const sizes = { sm: 'h-8 px-3 text-[13px]', md: 'h-10 px-4 text-sm', lg: 'h-12 px-6 text-[15px]' }
  const variants = {
    primary: 'bg-green text-[#06240F] hover:bg-[#2EDB6C] shadow-[0_0_0_1px_rgba(34,197,94,0.3),0_8px_20px_-8px_rgba(34,197,94,0.6)]',
    secondary: 'bg-surface-2 text-text border border-border hover:bg-surface-3 hover:border-border-strong',
    ghost: 'text-text-2 hover:text-text hover:bg-surface-2',
    rain: 'bg-rain text-[#06152B] hover:bg-[#7CB6FB]',
  }
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Card({ children, className = '', hover = false }: { children: ReactNode; className?: string; hover?: boolean }) {
  return (
    <div
      className={`rounded-card border border-border bg-surface shadow-card ${hover ? 'transition-all duration-200 hover:border-border-strong hover:bg-surface-2 hover:-translate-y-0.5' : ''} ${className}`}
    >
      {children}
    </div>
  )
}

export function SectionTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Chip({ active, onClick, children, className = '' }: { active?: boolean; onClick?: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-9 rounded-lg border px-3 text-[13px] font-semibold transition-all ${
        active ? 'border-green/50 bg-green-soft text-green' : 'border-border bg-surface-2 text-text-2 hover:border-border-strong hover:text-text'
      } ${className}`}
    >
      {children}
    </button>
  )
}
