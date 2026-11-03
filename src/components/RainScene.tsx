import { useMemo } from 'react'
import { seeded } from '../lib/rng'

/** Animated cloud + rain illustration. Drop density follows probability. */
export function RainScene({ probability, className = '' }: { probability: number; className?: string }) {
  const drops = useMemo(() => {
    const count = Math.round(4 + probability * 56)
    const rnd = seeded(`drops-${count}`)
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: 6 + rnd() * 88,
      delay: rnd() * 1.6,
      dur: 0.9 + rnd() * 0.8,
      len: 8 + rnd() * 10,
      op: 0.35 + rnd() * 0.5,
    }))
  }, [probability])

  const cloudTint = probability < 0.25 ? '#3A4556' : probability < 0.5 ? '#2F3A4B' : '#263040'
  const sunOpacity = Math.max(0, 1 - probability * 2.2)

  return (
    <div className={`overflow-hidden ${className}`} aria-hidden>
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(120% 90% at 50% 0%, rgba(96,165,250,${0.06 + probability * 0.18}) 0%, rgba(11,14,20,0) 70%)`,
        }}
      />
      {/* sun */}
      <div
        className="absolute right-[18%] top-[14%] h-14 w-14 rounded-full transition-opacity duration-700"
        style={{ background: 'radial-gradient(circle, #FBBF24 0%, rgba(251,191,36,0.4) 45%, rgba(251,191,36,0) 70%)', opacity: sunOpacity }}
      />
      {/* drops */}
      <div className="absolute inset-x-0 top-[42%] bottom-0">
        {drops.map((d) => (
          <span
            key={d.id}
            className="absolute block w-[2px] rounded-full"
            style={{
              left: `${d.x}%`,
              height: d.len,
              background: 'linear-gradient(to bottom, rgba(96,165,250,0), #60A5FA)',
              opacity: d.op,
              animation: `rc-fall ${d.dur}s linear ${d.delay}s infinite`,
            }}
          />
        ))}
      </div>
      {/* cloud */}
      <svg viewBox="0 0 200 90" className="absolute left-1/2 top-[8%] w-[62%] -translate-x-1/2 drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)] transition-all duration-700">
        <g fill={cloudTint} style={{ transition: 'fill .7s' }}>
          <circle cx="60" cy="55" r="28" />
          <circle cx="95" cy="40" r="34" />
          <circle cx="135" cy="52" r="28" />
          <rect x="60" y="52" width="75" height="32" rx="16" />
        </g>
        <g fill="#4B5868" opacity="0.5">
          <circle cx="95" cy="40" r="22" />
        </g>
      </svg>
      {/* ground glow */}
      <div className="absolute inset-x-0 bottom-0 h-10" style={{ background: 'linear-gradient(to top, rgba(11,14,20,0.9), rgba(11,14,20,0))' }} />
    </div>
  )
}
